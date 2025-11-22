/**
 * S3-based File Storage System for Digital Products
 * Handles secure file uploads, downloads, bandwidth tracking, and virus scanning
 */

import { storagePut, storageGet } from './storage';

export interface FileMetadata {
  fileId: string;
  productId: string;
  creatorId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  s3Key: string;
  s3Url: string;
  uploadedAt: Date;
  virusScanStatus: 'pending' | 'clean' | 'infected' | 'quarantined';
  virusScanDate?: Date;
  downloadCount: number;
  bandwidthUsed: number; // in bytes
  isActive: boolean;
}

export interface DownloadRecord {
  downloadId: string;
  fileId: string;
  userId: string;
  downloadedAt: Date;
  bytesDownloaded: number;
  ipAddress: string;
  userAgent: string;
}

export interface BandwidthStats {
  totalBandwidth: number;
  downloadCount: number;
  averageFileSize: number;
  lastDownloadAt?: Date;
}

class FileStorageManager {
  private files: Map<string, FileMetadata> = new Map();
  private downloads: Map<string, DownloadRecord> = new Map();
  private bandwidthStats: Map<string, BandwidthStats> = new Map();

  reset(): void {
    this.files.clear();
    this.downloads.clear();
    this.bandwidthStats.clear();
  }

  /**
   * Upload a file to S3
   */
  async uploadFile(
    productId: string,
    creatorId: string,
    fileName: string,
    fileBuffer: Buffer,
    mimeType: string
  ): Promise<FileMetadata> {
    const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const s3Key = `products/${creatorId}/${productId}/${fileId}/${fileName}`;

    try {
      const { url } = await storagePut(s3Key, fileBuffer, mimeType);

      const metadata: FileMetadata = {
        fileId,
        productId,
        creatorId,
        fileName,
        fileSize: fileBuffer.length,
        mimeType,
        s3Key,
        s3Url: url,
        uploadedAt: new Date(),
        virusScanStatus: 'pending',
        downloadCount: 0,
        bandwidthUsed: 0,
        isActive: true,
      };

      this.files.set(fileId, metadata);

      // Trigger virus scan (in real implementation, would call ClamAV or similar)
      this.scanFileForViruses(fileId);

      return metadata;
    } catch (error) {
      console.error('[FileStorage] Upload failed:', error);
      throw error;
    }
  }

  /**
   * Scan file for viruses (placeholder for real antivirus integration)
   */
  private async scanFileForViruses(fileId: string): Promise<void> {
    const file = this.files.get(fileId);
    if (!file) return;

    // In a real implementation, this would:
    // 1. Download file from S3
    // 2. Send to ClamAV or VirusTotal API
    // 3. Update scan status based on results

    // For now, simulate successful scan
    setTimeout(() => {
      file.virusScanStatus = 'clean';
      file.virusScanDate = new Date();
      this.files.set(fileId, file);
    }, 2000);
  }

  /**
   * Generate secure download link
   */
  async generateDownloadLink(fileId: string, expirationMinutes: number = 60): Promise<string> {
    const file = this.files.get(fileId);
    if (!file) throw new Error('File not found');

    if (file.virusScanStatus === 'infected' || file.virusScanStatus === 'quarantined') {
      throw new Error('File is infected and cannot be downloaded');
    }

    if (!file.isActive) {
      throw new Error('File is no longer available');
    }

    // Get presigned URL from S3
    const { url } = await storageGet(file.s3Key);
    return url;
  }

  /**
   * Record download
   */
  recordDownload(
    fileId: string,
    userId: string,
    bytesDownloaded: number,
    ipAddress: string,
    userAgent: string
  ): DownloadRecord {
    const downloadId = `download_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const record: DownloadRecord = {
      downloadId,
      fileId,
      userId,
      downloadedAt: new Date(),
      bytesDownloaded,
      ipAddress,
      userAgent,
    };

    this.downloads.set(downloadId, record);

    // Update file stats
    const file = this.files.get(fileId);
    if (file) {
      file.downloadCount += 1;
      file.bandwidthUsed += bytesDownloaded;
      this.files.set(fileId, file);

      // Update creator bandwidth stats
      const creatorKey = `creator_${file.creatorId}`;
      const stats = this.bandwidthStats.get(creatorKey) || {
        totalBandwidth: 0,
        downloadCount: 0,
        averageFileSize: 0,
        lastDownloadAt: undefined,
      };

      stats.totalBandwidth += bytesDownloaded;
      stats.downloadCount += 1;
      stats.averageFileSize = stats.totalBandwidth / stats.downloadCount;
      stats.lastDownloadAt = new Date();
      this.bandwidthStats.set(creatorKey, stats);
    }

    return record;
  }

  /**
   * Get file metadata
   */
  getFileMetadata(fileId: string): FileMetadata | undefined {
    return this.files.get(fileId);
  }

  /**
   * Get product files
   */
  getProductFiles(productId: string): FileMetadata[] {
    return Array.from(this.files.values()).filter(
      f => f.productId === productId && f.isActive
    );
  }

  /**
   * Get creator files
   */
  getCreatorFiles(creatorId: string): FileMetadata[] {
    return Array.from(this.files.values()).filter(
      f => f.creatorId === creatorId && f.isActive
    );
  }

  /**
   * Delete file
   */
  deleteFile(fileId: string): boolean {
    const file = this.files.get(fileId);
    if (!file) return false;

    file.isActive = false;
    this.files.set(fileId, file);
    return true;
  }

  /**
   * Get bandwidth statistics for creator
   */
  getCreatorBandwidthStats(creatorId: string): BandwidthStats {
    const key = `creator_${creatorId}`;
    return (
      this.bandwidthStats.get(key) || {
        totalBandwidth: 0,
        downloadCount: 0,
        averageFileSize: 0,
      }
    );
  }

  /**
   * Get download history for file
   */
  getFileDownloadHistory(fileId: string): DownloadRecord[] {
    return Array.from(this.downloads.values()).filter(d => d.fileId === fileId);
  }

  /**
   * Get creator download history
   */
  getCreatorDownloadHistory(creatorId: string): DownloadRecord[] {
    const creatorFiles = this.getCreatorFiles(creatorId);
    const fileIds = new Set(creatorFiles.map(f => f.fileId));

    return Array.from(this.downloads.values()).filter(d => fileIds.has(d.fileId));
  }

  /**
   * Get bandwidth usage by date
   */
  getBandwidthByDate(creatorId: string, days: number = 30): Map<string, number> {
    const history = this.getCreatorDownloadHistory(creatorId);
    const bandwidthByDate = new Map<string, number>();

    const now = new Date();
    for (let i = 0; i < days; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      bandwidthByDate.set(dateStr, 0);
    }

    for (const record of history) {
      const dateStr = record.downloadedAt.toISOString().split('T')[0];
      const current = bandwidthByDate.get(dateStr) || 0;
      bandwidthByDate.set(dateStr, current + record.bytesDownloaded);
    }

    return bandwidthByDate;
  }

  /**
   * Get file virus scan status
   */
  getVirusScanStatus(fileId: string): string | undefined {
    const file = this.files.get(fileId);
    return file?.virusScanStatus;
  }

  /**
   * Format bytes to human readable
   */
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Get file statistics
   */
  getFileStats(fileId: string): {
    downloads: number;
    bandwidth: string;
    lastDownload?: Date;
  } | null {
    const file = this.files.get(fileId);
    if (!file) return null;

    const history = this.getFileDownloadHistory(fileId);
    const lastDownload = history.length > 0 ? history[history.length - 1].downloadedAt : undefined;

    return {
      downloads: file.downloadCount,
      bandwidth: this.formatBytes(file.bandwidthUsed),
      lastDownload,
    };
  }
}

export const fileStorageManager = new FileStorageManager();

export default fileStorageManager;
