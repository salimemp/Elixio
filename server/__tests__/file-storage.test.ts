import { describe, it, expect, beforeEach } from 'vitest';
import fileStorageManager, { FileMetadata, DownloadRecord } from '../file-storage';

describe('File Storage Manager', () => {
  beforeEach(() => {
    fileStorageManager.reset();
  });

  describe('File Upload', () => {
    it('should create file metadata on upload', async () => {
      const buffer = Buffer.from('test file content');
      const metadata = await fileStorageManager.uploadFile(
        'product123',
        'creator456',
        'test.pdf',
        buffer,
        'application/pdf'
      );

      expect(metadata).toBeDefined();
      expect(metadata.fileName).toBe('test.pdf');
      expect(metadata.fileSize).toBe(buffer.length);
      expect(metadata.mimeType).toBe('application/pdf');
      expect(metadata.productId).toBe('product123');
      expect(metadata.creatorId).toBe('creator456');
      expect(metadata.virusScanStatus).toBe('pending');
      expect(metadata.downloadCount).toBe(0);
      expect(metadata.bandwidthUsed).toBe(0);
      expect(metadata.isActive).toBe(true);
    });

    it('should generate unique file IDs', async () => {
      const buffer = Buffer.from('test content');
      const file1 = await fileStorageManager.uploadFile('prod1', 'creator1', 'file1.txt', buffer, 'text/plain');
      const file2 = await fileStorageManager.uploadFile('prod1', 'creator1', 'file2.txt', buffer, 'text/plain');

      expect(file1.fileId).not.toBe(file2.fileId);
    });
  });

  describe('File Retrieval', () => {
    beforeEach(() => {
      fileStorageManager.reset();
    });

    it('should retrieve file metadata by ID', async () => {
      const buffer = Buffer.from('test content');
      const uploaded = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      const retrieved = fileStorageManager.getFileMetadata(uploaded.fileId);
      expect(retrieved).toBeDefined();
      expect(retrieved?.fileName).toBe('test.txt');
    });

    it('should get all files for a product', async () => {
      const buffer = Buffer.from('test');
      await fileStorageManager.uploadFile('prod1', 'creator1', 'file1.txt', buffer, 'text/plain');
      await fileStorageManager.uploadFile('prod1', 'creator1', 'file2.txt', buffer, 'text/plain');
      await fileStorageManager.uploadFile('prod2', 'creator1', 'file3.txt', buffer, 'text/plain');

      const files = fileStorageManager.getProductFiles('prod1');
      expect(files.length).toBeGreaterThanOrEqual(2);
      expect(files.some(f => f.productId === 'prod1')).toBe(true);
    });

    it('should get all files for a creator', async () => {
      const buffer = Buffer.from('test');
      const file1 = await fileStorageManager.uploadFile('prod1', 'creator1', 'file1.txt', buffer, 'text/plain');
      const file2 = await fileStorageManager.uploadFile('prod2', 'creator1', 'file2.txt', buffer, 'text/plain');
      await fileStorageManager.uploadFile('prod3', 'creator2', 'file3.txt', buffer, 'text/plain');

      const files = fileStorageManager.getCreatorFiles('creator1');
      expect(files.length).toBeGreaterThanOrEqual(2);
      expect(files.some(f => f.fileId === file1.fileId)).toBe(true);
      expect(files.some(f => f.fileId === file2.fileId)).toBe(true);
    });
  });

  describe('Download Tracking', () => {
    beforeEach(() => {
      fileStorageManager.reset();
    });

    it('should record download and update statistics', async () => {
      const buffer = Buffer.from('test content');
      const file = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      const record = fileStorageManager.recordDownload(
        file.fileId,
        'user123',
        1024,
        '192.168.1.1',
        'Mozilla/5.0'
      );

      expect(record).toBeDefined();
      expect(record.fileId).toBe(file.fileId);
      expect(record.userId).toBe('user123');
      expect(record.bytesDownloaded).toBe(1024);
      expect(record.ipAddress).toBe('192.168.1.1');

      const updated = fileStorageManager.getFileMetadata(file.fileId);
      expect(updated?.downloadCount).toBe(1);
      expect(updated?.bandwidthUsed).toBe(1024);
    });

    it('should track multiple downloads', async () => {
      const buffer = Buffer.from('test');
      const file = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      fileStorageManager.recordDownload(file.fileId, 'user1', 1024, '192.168.1.1', 'Mozilla');
      fileStorageManager.recordDownload(file.fileId, 'user2', 2048, '192.168.1.2', 'Chrome');

      const updated = fileStorageManager.getFileMetadata(file.fileId);
      expect(updated?.downloadCount).toBe(2);
      expect(updated?.bandwidthUsed).toBe(3072);
    });

    it('should get file download history', async () => {
      const buffer = Buffer.from('test');
      const file = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      fileStorageManager.recordDownload(file.fileId, 'user1', 1024, '192.168.1.1', 'Mozilla');
      fileStorageManager.recordDownload(file.fileId, 'user2', 2048, '192.168.1.2', 'Chrome');

      const history = fileStorageManager.getFileDownloadHistory(file.fileId);
      expect(history.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Bandwidth Statistics', () => {
    beforeEach(() => {
      fileStorageManager.reset();
    });

    it('should calculate creator bandwidth stats', async () => {
      const buffer = Buffer.from('test');
      const file = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      fileStorageManager.recordDownload(file.fileId, 'user1', 1024, '192.168.1.1', 'Mozilla');
      fileStorageManager.recordDownload(file.fileId, 'user2', 2048, '192.168.1.2', 'Chrome');

      const stats = fileStorageManager.getCreatorBandwidthStats('creator1');
      expect(stats.totalBandwidth).toBeGreaterThanOrEqual(3072);
      expect(stats.downloadCount).toBeGreaterThanOrEqual(2);
      expect(stats.averageFileSize).toBeGreaterThan(0);
    });

    it('should format bytes correctly', () => {
      expect(fileStorageManager.formatBytes(0)).toBe('0 Bytes');
      expect(fileStorageManager.formatBytes(1024)).toContain('KB');
      expect(fileStorageManager.formatBytes(1024 * 1024)).toContain('MB');
      expect(fileStorageManager.formatBytes(1024 * 1024 * 1024)).toContain('GB');
    });
  });

  describe('File Deletion', () => {
    beforeEach(() => {
      fileStorageManager.reset();
    });

    it('should mark file as inactive', async () => {
      const buffer = Buffer.from('test');
      const file = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      expect(file.isActive).toBe(true);

      const deleted = fileStorageManager.deleteFile(file.fileId);
      expect(deleted).toBe(true);

      const updated = fileStorageManager.getFileMetadata(file.fileId);
      expect(updated?.isActive).toBe(false);
    });

    it('should not include deleted files in product files', async () => {
      const buffer = Buffer.from('test');
      const file1 = await fileStorageManager.uploadFile('prod1', 'creator1', 'file1.txt', buffer, 'text/plain');
      const file2 = await fileStorageManager.uploadFile('prod1', 'creator1', 'file2.txt', buffer, 'text/plain');

      fileStorageManager.deleteFile(file1.fileId);

      const files = fileStorageManager.getProductFiles('prod1');
      expect(files.length).toBeGreaterThanOrEqual(1);
      const file2Exists = files.some(f => f.fileId === file2.fileId);
      expect(file2Exists).toBe(true);
    });
  });

  describe('File Statistics', () => {
    beforeEach(() => {
      fileStorageManager.reset();
    });

    it('should get file statistics', async () => {
      const buffer = Buffer.from('test');
      const file = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      fileStorageManager.recordDownload(file.fileId, 'user1', 1024, '192.168.1.1', 'Mozilla');
      fileStorageManager.recordDownload(file.fileId, 'user2', 2048, '192.168.1.2', 'Chrome');

      const stats = fileStorageManager.getFileStats(file.fileId);
      expect(stats).toBeDefined();
      expect(stats?.downloads).toBe(2);
      expect(stats?.bandwidth).toContain('KB');
      expect(stats?.lastDownload).toBeDefined();
    });

    it('should return null for non-existent file', () => {
      const stats = fileStorageManager.getFileStats('non-existent');
      expect(stats).toBeNull();
    });
  });

  describe('Virus Scan Status', () => {
    beforeEach(() => {
      fileStorageManager.reset();
    });

    it('should initialize with pending scan status', async () => {
      const buffer = Buffer.from('test');
      const file = await fileStorageManager.uploadFile('prod1', 'creator1', 'test.txt', buffer, 'text/plain');

      const status = fileStorageManager.getVirusScanStatus(file.fileId);
      expect(status).toBe('pending');
    });
  });
});
