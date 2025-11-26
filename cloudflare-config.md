# Cloudflare Configuration for elixio.win

## Domain Setup

### DNS Records

```
Type    Name              Content                    TTL    Proxy
A       elixio.win        <kubernetes-ingress-ip>    Auto   Proxied
CNAME   www               elixio.win                 Auto   Proxied
CNAME   api               <api-endpoint>             Auto   Proxied
CNAME   cdn               <cdn-endpoint>             Auto   Proxied
MX      elixio.win        mail.elixio.win (10)       Auto   DNS only
TXT     elixio.win        v=spf1 include:_spf.google.com ~all
```

## SSL/TLS Configuration

### Certificate Settings
- **SSL/TLS Encryption Mode**: Full (strict)
- **Minimum TLS Version**: TLS 1.2
- **Always Use HTTPS**: Enabled
- **HSTS**: Enabled (max-age=31536000; includeSubDomains; preload)

### Certificate Authority
- **Certificate Authority**: Let's Encrypt (via Cloudflare)
- **Auto Renewal**: Enabled

## Performance Settings

### Caching
- **Browser Cache TTL**: 30 minutes (for static assets)
- **Cache Level**: Cache Everything (for static content)
- **Cache Rules**:
  - `/api/*` → Cache Level: Bypass
  - `/static/*` → Cache Level: Cache Everything, TTL: 1 year
  - `/images/*` → Cache Level: Cache Everything, TTL: 1 month

### Compression
- **Brotli Compression**: Enabled
- **Gzip Compression**: Enabled
- **Minify**: HTML, CSS, JavaScript enabled

### Image Optimization
- **Cloudflare Image Optimization**: Enabled
- **Polish**: Lossless
- **WebP**: Enabled

## Security Settings

### DDoS Protection
- **DDoS Protection Level**: High
- **Security Level**: High
- **Challenge Passage**: 30 minutes

### WAF (Web Application Firewall)
- **OWASP ModSecurity Core Rule Set**: Enabled
- **Cloudflare Managed Rules**: Enabled
- **Rate Limiting**: 
  - `/api/auth/*` → 10 requests per 60 seconds
  - `/api/search/*` → 30 requests per 60 seconds
  - `/api/upload/*` → 5 requests per 60 seconds

### Bot Management
- **Bot Fight Mode**: Enabled
- **Super Bot Fight Mode**: Enabled (if available)
- **Verified Bots**: Allow
- **Unverified Bots**: Challenge
- **Likely Automated Browsers**: Challenge

### Security Headers
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;
```

## Analytics & Monitoring

### Cloudflare Analytics
- **Enable Analytics**: Yes
- **Real-time Logs**: Enabled
- **GraphQL Analytics**: Enabled

### Page Rules
- **Rule 1**: `elixio.win/static/*`
  - Cache Level: Cache Everything
  - Browser Cache TTL: 1 year
  
- **Rule 2**: `elixio.win/api/*`
  - Cache Level: Bypass
  - Security Level: High

## Backup & Disaster Recovery

### Backup Strategy
- **Database Backups**: Daily at 2 AM UTC
- **Backup Retention**: 30 days
- **Backup Location**: AWS S3 (or alternative)
- **Replication**: Multi-region replication enabled

### Disaster Recovery Plan
- **RTO (Recovery Time Objective)**: 1 hour
- **RPO (Recovery Point Objective)**: 15 minutes
- **Failover**: Automatic to secondary region
- **Testing**: Monthly DR drills

## Monitoring & Alerting

### Uptime Monitoring
- **Check Interval**: 60 seconds
- **Regions**: US, EU, APAC
- **Alert on Failure**: Immediate
- **Notification Channels**: Email, Slack, PagerDuty

### Performance Monitoring
- **Page Load Time**: Alert if > 3 seconds
- **Error Rate**: Alert if > 1%
- **API Response Time**: Alert if > 500ms

## S3 Alternative: Wasabi

### Why Wasabi?
- **Cost**: $5.99/TB/month (vs AWS S3 $23/TB)
- **Performance**: 100% S3 API compatible
- **Reliability**: 99.9% uptime SLA
- **Features**: Unlimited bandwidth, no egress fees

### Wasabi Configuration

```bash
# Wasabi S3 Endpoint
Endpoint: s3.wasabisys.com
Region: us-east-1

# Bucket Configuration
Bucket Name: elixio-marketplace-storage
Access Policy: Private
Versioning: Enabled
Lifecycle Rules:
  - Archive to Glacier after 90 days
  - Delete after 1 year
```

### Alternative Options

1. **Backblaze B2**
   - Cost: $6/TB/month
   - Features: 1GB free, S3-compatible API
   - Best for: Small to medium deployments

2. **DigitalOcean Spaces**
   - Cost: $5/month + $0.02/GB transfer
   - Features: 250GB included, CDN integration
   - Best for: Integrated hosting solution

3. **Linode Object Storage**
   - Cost: $5/month for 250GB
   - Features: S3-compatible, integrated with Linode
   - Best for: Linode infrastructure users

## Recommendation

**Use Wasabi** for the following reasons:
- Lowest total cost of ownership
- No egress fees (critical for high-traffic sites)
- 100% S3 API compatible (no code changes needed)
- Excellent performance and reliability
- Unlimited bandwidth included

## Implementation Steps

1. Create Wasabi account and bucket
2. Generate API credentials
3. Update storage configuration in application
4. Migrate existing files from current storage
5. Update DNS records for CDN
6. Enable Cloudflare caching for static assets
7. Monitor performance and costs
8. Set up automated backups

## Cost Estimation

### Monthly Costs

| Service | Cost | Notes |
|---------|------|-------|
| Kubernetes (3 nodes) | $150-300 | Varies by provider |
| Database (MySQL) | $50-100 | Managed service |
| Wasabi Storage | $30-50 | 5-10TB estimated |
| Cloudflare Pro | $20 | DDoS + WAF |
| Monitoring/Logging | $50-100 | Datadog/New Relic |
| **Total** | **$300-570** | Estimated monthly |

## Security Checklist

- [ ] Enable HTTPS/TLS 1.2+
- [ ] Configure HSTS headers
- [ ] Enable WAF rules
- [ ] Set up DDoS protection
- [ ] Configure rate limiting
- [ ] Enable bot protection
- [ ] Set security headers
- [ ] Enable 2FA for Cloudflare account
- [ ] Regular security audits
- [ ] Incident response plan
