# Security Documentation

## Security Posture

This document outlines the security measures, policies, and procedures for the SOYL Cosmetics ecommerce platform.

## Security Principles

1. **Defense in Depth**: Multiple layers of security
2. **Least Privilege**: Minimal required permissions
3. **Zero Trust**: Verify all requests
4. **Security by Design**: Built-in from the start
5. **Regular Audits**: Continuous security review

## Infrastructure Security

### Network Security

- **Private Cloud SQL**: Database accessible only via VPC
- **VPC Connector**: Secure Cloud Run → Cloud SQL connection
- **No Public IPs**: Database and Redis use private IPs only
- **Cloud Armor**: Web Application Firewall (WAF)
  - OWASP Top 10 protection
  - Rate limiting rules
  - DDoS protection
  - Geographic restrictions (optional)

### Identity & Access Management (IAM)

**Service Accounts**:
- `cloud-run-sa`: Cloud Run service account
  - `roles/cloudsql.client` - Database access
  - `roles/storage.objectAdmin` - Storage access
  - `roles/secretmanager.secretAccessor` - Secret access
  - `roles/bigquery.dataEditor` - BigQuery access
  - `roles/pubsub.publisher` - Pub/Sub publishing
  - `roles/aiplatform.user` - Vertex AI access

- `cloud-build-sa`: Cloud Build service account
  - `roles/run.admin` - Deploy to Cloud Run
  - `roles/iam.serviceAccountUser` - Use service accounts
  - `roles/artifactregistry.writer` - Push images

**Principle of Least Privilege**:
- Each service account has only required permissions
- No service account has admin/owner roles
- Regular review of IAM bindings

### Secret Management

**Secrets Stored in Secret Manager**:
- `database-url`: PostgreSQL connection string
- `jwt-secret`: JWT signing secret
- `vertex-api-key`: Vertex AI API key (if required)

**Best Practices**:
- Never commit secrets to version control
- Use Secret Manager for all sensitive data
- Rotate secrets regularly (see Rotation Procedures)
- Use secret versions for rollback capability

## Application Security

### Authentication

**JWT Tokens**:
- Access tokens: 15-minute expiry
- Refresh tokens: 7-day expiry, stored in database
- Token revocation: Refresh tokens can be revoked
- Secure storage: Tokens stored in localStorage (consider httpOnly cookies for production)

**Password Security**:
- Hashing: bcrypt with 10 salt rounds
- Minimum length: 8 characters
- No password storage: Only hashes stored
- Password reset: Implement for production

### Authorization

**Role-Based Access Control (RBAC)**:
- `ADMIN`: Full access to admin panel
- `CUSTOMER`: Limited to own orders

**Route Protection**:
- Admin routes require `ADMIN` role
- Customer routes require authentication
- Public routes: Product listing, product detail

### Input Validation

**Validation Framework**: Zod schemas

**Validated Inputs**:
- All API request bodies
- Query parameters
- Path parameters
- File uploads (size, type limits)

**Sanitization**:
- SQL injection: Prevented by Prisma (parameterized queries)
- XSS: Input sanitization, output encoding
- CSRF: SameSite cookies, CSRF tokens (if needed)

### Rate Limiting

**Implementation**: express-rate-limit with Redis store

**Limits**:
- General API: 100 requests per 15 minutes per IP
- Auth endpoints: 10 requests per 15 minutes per IP
- Admin endpoints: 50 requests per 15 minutes per IP

**Protection**:
- Prevents brute force attacks
- Reduces API abuse
- Protects against DDoS

### Security Headers

**Helmet.js Configuration**:
- `Content-Security-Policy`: Restrict resource loading
- `X-Frame-Options`: Prevent clickjacking
- `X-Content-Type-Options`: Prevent MIME sniffing
- `Strict-Transport-Security`: Force HTTPS
- `X-XSS-Protection`: XSS protection

## Data Security

### Encryption

**At Rest**:
- Cloud SQL: GCP default encryption
- Cloud Storage: GCP default encryption
- Secret Manager: GCP managed encryption

**In Transit**:
- HTTPS/TLS for all external connections
- Database: SSL/TLS required
- Internal: GCP private network encryption

### Data Classification

**Sensitive Data**:
- User passwords (hashed)
- JWT secrets
- Database credentials
- API keys

**Personal Data (PII)**:
- User emails
- Shipping addresses
- Order information

**Handling**:
- Encrypt sensitive data
- Limit access to PII
- Implement data retention policies
- GDPR compliance considerations

### Database Security

**Access Control**:
- Private IP only
- VPC-only access
- Service account authentication
- No public internet access

**Backup Security**:
- Encrypted backups
- Access-controlled backup storage
- Regular backup testing

## Security Checklist

### Pre-Deployment

- [ ] All secrets in Secret Manager
- [ ] Database uses private IP
- [ ] VPC connector configured
- [ ] IAM roles follow least privilege
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] HTTPS enforced
- [ ] Cloud Armor rules configured
- [ ] Monitoring and alerts set up

### Post-Deployment

- [ ] Security audit logs enabled
- [ ] Regular security scans
- [ ] Penetration testing (optional)
- [ ] Dependency vulnerability scanning
- [ ] Log review procedures
- [ ] Incident response plan

### Ongoing

- [ ] Monthly secret rotation
- [ ] Quarterly IAM review
- [ ] Regular dependency updates
- [ ] Security patch management
- [ ] Access review and cleanup
- [ ] Security training for team

## Secret Rotation Procedures

### Database Password

1. Generate new password
2. Update Secret Manager secret version
3. Update Cloud SQL user password
4. Restart Cloud Run services (picks up new secret)
5. Verify connection works
6. Delete old secret version (after verification)

### JWT Secret

1. Generate new JWT secret
2. Update Secret Manager
3. Restart Cloud Run services
4. **Note**: All existing tokens will be invalid
5. Users will need to re-authenticate

### Rotation Schedule

- **Database Password**: Every 90 days
- **JWT Secret**: Every 180 days (or on security incident)
- **API Keys**: As needed

## OWASP Top 10 Mitigation

1. **Injection**: Prisma parameterized queries, input validation
2. **Broken Authentication**: Strong password hashing, JWT best practices
3. **Sensitive Data Exposure**: Encryption at rest and in transit
4. **XML External Entities**: Not applicable (no XML processing)
5. **Broken Access Control**: Role-based access, route protection
6. **Security Misconfiguration**: Security headers, secure defaults
7. **XSS**: Input sanitization, CSP headers
8. **Insecure Deserialization**: JSON validation with Zod
9. **Using Components with Known Vulnerabilities**: Regular dependency updates
10. **Insufficient Logging**: Structured logging, audit trails

## Incident Response

### Security Incident Procedure

1. **Identify**: Detect and confirm security incident
2. **Contain**: Isolate affected systems
3. **Eradicate**: Remove threat
4. **Recover**: Restore services
5. **Lessons Learned**: Post-incident review

### Contacts

- **Security Team**: [To be configured]
- **GCP Support**: Via GCP Console
- **Emergency**: [To be configured]

## Compliance Considerations

### GDPR

- **Data Minimization**: Collect only necessary data
- **Right to Access**: Provide user data export
- **Right to Deletion**: Implement account deletion
- **Data Portability**: Export user data
- **Privacy Policy**: Required for production

### PCI DSS (if adding payment)

- **Card Data**: Never store card numbers
- **Tokenization**: Use payment gateway tokens
- **Encryption**: Encrypt all payment data
- **Access Control**: Restrict payment data access

## Penetration Testing Checklist

- [ ] Authentication bypass attempts
- [ ] SQL injection attempts
- [ ] XSS payload testing
- [ ] CSRF token validation
- [ ] Rate limiting effectiveness
- [ ] Authorization bypass attempts
- [ ] Secret exposure scanning
- [ ] API endpoint enumeration
- [ ] File upload vulnerabilities
- [ ] Session management testing

## Security Monitoring

### Logs to Monitor

- Failed authentication attempts
- Unauthorized access attempts
- High error rates
- Unusual traffic patterns
- Database connection failures
- Secret access attempts

### Alerts

- Multiple failed logins from same IP
- Unusual API usage patterns
- High error rates
- Database connection issues
- Secret access failures

## Security Updates

### Dependency Updates

- **Automated**: Dependabot or similar
- **Manual Review**: Security patches
- **Testing**: Test updates before production
- **Schedule**: Weekly dependency updates

### Security Patches

- **GCP Services**: Automatic updates
- **Application**: Manual updates via CI/CD
- **Emergency Patches**: Immediate deployment process

## Training & Awareness

- **Security Best Practices**: Regular team training
- **Incident Response**: Team drills
- **Secure Coding**: Code review guidelines
- **Threat Awareness**: Stay updated on threats

## Contact

For security concerns:
- **Email**: security@soylcosmetics.com (to be configured)
- **GCP Security**: Via GCP Console support

---

**Last Updated**: [Date]
**Next Review**: [Date + 3 months]

