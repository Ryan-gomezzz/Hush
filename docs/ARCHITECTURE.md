# Architecture Documentation

## System Overview

The SOYL Cosmetics ecommerce platform is a cloud-native application built on Google Cloud Platform, designed for scalability, security, and performance.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Internet Users                         │
└───────────────────────┬───────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Cloud Load Balancer                       │
│                    (Cloud Run Managed)                      │
└───────────────────────┬───────────────────────────────────────┘
                        │
        ┌───────────────┴───────────────┐
        │                               │
        ▼                               ▼
┌───────────────┐             ┌───────────────┐
│  Next.js Web  │             │  Express API  │
│  (Cloud Run)  │◄────────────│  (Cloud Run)  │
└───────┬───────┘             └───────┬───────┘
        │                               │
        │                               │
        │        ┌──────────────────────┼──────────────────────┐
        │        │                      │                      │
        ▼        ▼                      ▼                      ▼
┌──────────┐ ┌──────────┐      ┌──────────┐          ┌──────────┐
│  Cloud   │ │  Redis   │      │  Cloud   │          │  Vertex  │
│ Storage  │ │(Memory-  │      │   SQL    │          │    AI    │
│          │ │  store)  │      │(Postgres)│          │          │
└──────────┘ └──────────┘      └──────────┘          └──────────┘
        │                               │                      │
        │                               │                      │
        └───────────────┬───────────────┴──────────────────────┘
                        │
                        ▼
                ┌──────────┐
                │  Pub/Sub │
                └─────┬────┘
                      │
                      ▼
                ┌──────────┐
                │ BigQuery │
                └──────────┘
```

## Component Details

### Frontend (Next.js)

**Location**: `web/`

**Responsibilities**:
- Customer-facing storefront
- Admin panel interface
- Client-side state management
- API client integration
- Analytics event tracking

**Key Features**:
- Server-side rendering (SSR)
- Static site generation (SSG) where applicable
- Client-side routing
- Responsive design with Tailwind CSS

**Pages**:
- `/` - Product listing
- `/product/[slug]` - Product detail
- `/checkout` - Checkout flow
- `/chat` - Chatbot interface
- `/admin/*` - Admin panel routes

### Backend API (Express)

**Location**: `api/`

**Responsibilities**:
- RESTful API endpoints
- Business logic
- Database operations
- Authentication & authorization
- External service integration

**Key Components**:
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic layer
- **Routes**: Express route definitions
- **Middleware**: Auth, validation, error handling
- **Lib**: Utilities (auth, storage, analytics, etc.)

**API Endpoints**:
- `/api/auth/*` - Authentication
- `/api/products/*` - Product management
- `/api/inventory/*` - Inventory management
- `/api/coupons/*` - Coupon management
- `/api/orders/*` - Order management
- `/api/chatbot/*` - AI chatbot
- `/api/events` - Analytics events
- `/api/admin/*` - Admin operations

### Database (Cloud SQL PostgreSQL)

**Schema**: Managed by Prisma ORM

**Models**:
- `User` - User accounts (admin/customer)
- `Product` - Product catalog
- `ProductImage` - Product images
- `Inventory` - Stock levels
- `Coupon` - Discount codes
- `Order` - Customer orders
- `OrderItem` - Order line items
- `RefreshToken` - JWT refresh tokens

**Features**:
- Private IP connectivity via VPC
- Automated backups
- Point-in-time recovery
- High availability (optional)

### Cache (Redis Memorystore)

**Purpose**:
- Session storage
- Rate limiting
- Product catalog caching
- Query result caching

**Configuration**:
- Basic tier (1GB default)
- Private network access
- Automatic failover

### Storage (Cloud Storage)

**Purpose**:
- Product images
- Document storage (chatbot)
- Static assets

**Features**:
- Uniform bucket-level access
- Lifecycle rules
- CORS configuration
- Signed URLs for private access

### Analytics Pipeline

**Flow**:
1. Client sends event to `/api/events`
2. API publishes to Pub/Sub topic
3. Cloud Run Job consumes messages
4. Events written to BigQuery partitioned table
5. Scheduled queries aggregate metrics
6. Admin dashboard queries BigQuery

**Event Types**:
- `page_view` - Page visits
- `product_view` - Product page views
- `add_to_cart` - Cart additions
- `checkout_started` - Checkout initiation
- `order_completed` - Order completion

### AI Chatbot (Vertex AI)

**Components**:
1. **Embedding Generation**: Convert documents to vectors
2. **Matching Engine**: Store and query embeddings
3. **Text Generation**: Generate responses using context

**Flow**:
1. Admin uploads FAQ/product docs
2. Documents processed and embedded
3. Embeddings stored in Matching Engine
4. User query → embedding → similarity search
5. Top-K documents retrieved
6. Context built → Vertex AI text generation
7. Response returned to user

**Fallback**: If no relevant docs found, uses product catalog as context

## Data Flow

### Order Creation Flow

```
1. Customer adds items to cart (client-side state)
2. Customer clicks checkout
3. POST /api/orders with cart items
4. API validates inventory (check available qty)
5. Reserve inventory (update Inventory.reserved)
6. Calculate totals
7. Apply coupon if provided
8. Create Order record (status: PENDING)
9. Create OrderItem records
10. Commit inventory (decrement qty, release reserved)
11. Publish analytics event
12. Return order confirmation
```

### Authentication Flow

```
1. POST /api/auth/login {email, password}
2. Verify credentials (bcrypt compare)
3. Generate JWT access token (15min expiry)
4. Generate JWT refresh token (7day expiry)
5. Store refresh token in database
6. Return tokens to client
7. Client stores tokens in localStorage
8. Subsequent requests include Bearer token
9. API validates token on protected routes
10. On 401, client uses refresh token to get new access token
```

### Analytics Event Flow

```
1. Client calls apiClient.trackEvent()
2. POST /api/events {eventType, payload}
3. API publishes to Pub/Sub topic
4. Returns immediately (async processing)
5. Cloud Run Job subscribes to topic
6. Job processes batch of events
7. Events written to BigQuery events table
8. Scheduled query runs daily aggregations
9. Admin dashboard queries aggregated data
```

## Security Architecture

### Network Security

- **Private Cloud SQL**: No public IP, VPC-only access
- **VPC Connector**: Cloud Run → Cloud SQL private connection
- **Cloud Armor**: WAF rules, rate limiting, DDoS protection

### Authentication & Authorization

- **JWT Tokens**: Stateless authentication
- **Refresh Tokens**: Stored in database, revocable
- **Role-Based Access**: ADMIN vs CUSTOMER roles
- **Password Hashing**: bcrypt with salt rounds

### Secret Management

- **Secret Manager**: All secrets stored in GCP Secret Manager
- **No Hardcoded Secrets**: All secrets from environment variables
- **Rotation**: Manual rotation process documented

### Data Protection

- **Encryption at Rest**: GCP default encryption
- **Encryption in Transit**: HTTPS/TLS for all connections
- **Input Validation**: Zod schemas for all inputs
- **SQL Injection Prevention**: Prisma parameterized queries

## Scalability

### Horizontal Scaling

- **Cloud Run**: Auto-scales based on traffic (0 to N instances)
- **Database**: Read replicas can be added
- **Redis**: Can scale to higher tiers

### Vertical Scaling

- **Cloud Run**: Adjust CPU/memory per instance
- **Cloud SQL**: Upgrade instance tier
- **Redis**: Increase memory size

### Caching Strategy

- **Product Catalog**: Redis cache (5-10 min TTL)
- **Query Results**: Redis cache for expensive queries
- **Session Data**: Redis storage

## Monitoring & Observability

### Logging

- **Structured Logs**: JSON format with request IDs
- **Cloud Logging**: Centralized log aggregation
- **Log Levels**: Error, Warn, Info, Debug

### Metrics

- **Cloud Monitoring**: Custom metrics
  - Request count
  - Error rate
  - Latency (p50, p95, p99)
  - Database connections
  - Inventory levels

### Tracing

- **Cloud Trace**: Distributed tracing
- **Request Correlation**: Request ID propagation
- **Span Tracking**: Service-to-service calls

### Alerts

- **Uptime Checks**: API and web health checks
- **Error Rate**: Alert on >5% error rate
- **Latency**: Alert on p95 > 2s
- **Budget**: Alert on spending thresholds

## Disaster Recovery

### Backups

- **Cloud SQL**: Automated daily backups
- **Point-in-Time Recovery**: 7-day retention
- **Backup Retention**: 7 backups retained

### Recovery Procedures

1. **Database Restore**: Use Cloud SQL backup restore
2. **Service Rollback**: Use Cloud Run revision rollback
3. **Infrastructure**: Terraform state for recreation

## Cost Optimization

### Strategies

- **Cloud Run**: Scale to zero when idle
- **BigQuery**: Partitioned tables, query optimization
- **Cloud Storage**: Lifecycle rules for old files
- **Redis**: Appropriate tier for workload
- **Database**: Right-sizing instance tier

### Budget Management

- **Budget Alerts**: Configured at 50%, 90%, 100%
- **Cost Monitoring**: Regular review of spending
- **Resource Cleanup**: Remove unused resources

## Future Enhancements

- **CDN**: Cloud CDN for static assets
- **Search**: Algolia or Elasticsearch integration
- **Payment Gateway**: Stripe/Razorpay integration
- **Email Service**: SendGrid/SES for notifications
- **Multi-region**: Deploy to multiple regions
- **GraphQL API**: Alternative to REST
- **WebSockets**: Real-time updates
- **Microservices**: Split into smaller services

