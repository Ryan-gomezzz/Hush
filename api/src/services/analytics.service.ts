import { BigQuery } from '@google-cloud/bigquery';

const projectId = process.env.GCP_PROJECT_ID || '';
const datasetId = process.env.BIGQUERY_DATASET || 'analytics';
const tableId = process.env.BIGQUERY_EVENTS_TABLE || 'events';

let bigquery: BigQuery | null = null;

function getBigQuery(): BigQuery {
  if (!bigquery) {
    bigquery = new BigQuery({ projectId });
  }
  return bigquery;
}

export class AnalyticsService {
  async getDailyMetrics(startDate: string, endDate: string) {
    const query = `
      SELECT
        DATE(created_at) as date,
        COUNTIF(event_type = 'page_view') as page_views,
        COUNTIF(event_type = 'product_view') as product_views,
        COUNTIF(event_type = 'add_to_cart') as add_to_carts,
        COUNTIF(event_type = 'checkout_started') as checkouts_started,
        COUNTIF(event_type = 'order_completed') as orders_completed,
        SUM(CASE WHEN event_type = 'order_completed' THEN CAST(JSON_EXTRACT_SCALAR(payload, '$.total_cents') AS INT64) ELSE 0 END) / 100.0 as revenue_inr,
        COUNT(DISTINCT user_id) as unique_users
      FROM \`${projectId}.${datasetId}.${tableId}\`
      WHERE DATE(created_at) BETWEEN @startDate AND @endDate
      GROUP BY date
      ORDER BY date DESC
    `;

    const options = {
      query,
      params: {
        startDate,
        endDate,
      },
    };

    const [rows] = await getBigQuery().query(options);
    return rows;
  }

  async getTopProducts(limit: number = 10, startDate?: string, endDate?: string) {
    let query = `
      SELECT
        JSON_EXTRACT_SCALAR(payload, '$.productId') as product_id,
        JSON_EXTRACT_SCALAR(payload, '$.productName') as product_name,
        COUNT(*) as views
      FROM \`${projectId}.${datasetId}.${tableId}\`
      WHERE event_type = 'product_view'
    `;

    const params: any = {};

    if (startDate && endDate) {
      query += ` AND DATE(created_at) BETWEEN @startDate AND @endDate`;
      params.startDate = startDate;
      params.endDate = endDate;
    }

    query += `
      GROUP BY product_id, product_name
      ORDER BY views DESC
      LIMIT @limit
    `;

    params.limit = limit;

    const options = {
      query,
      params,
    };

    const [rows] = await getBigQuery().query(options);
    return rows;
  }

  async getConversionRate(startDate: string, endDate: string) {
    const query = `
      WITH events AS (
        SELECT
          DATE(created_at) as date,
          COUNTIF(event_type = 'add_to_cart') as add_to_carts,
          COUNTIF(event_type = 'checkout_started') as checkouts_started,
          COUNTIF(event_type = 'order_completed') as orders_completed
        FROM \`${projectId}.${datasetId}.${tableId}\`
        WHERE DATE(created_at) BETWEEN @startDate AND @endDate
        GROUP BY date
      )
      SELECT
        date,
        add_to_carts,
        checkouts_started,
        orders_completed,
        SAFE_DIVIDE(orders_completed, add_to_carts) * 100 as conversion_rate
      FROM events
      ORDER BY date DESC
    `;

    const options = {
      query,
      params: {
        startDate,
        endDate,
      },
    };

    const [rows] = await getBigQuery().query(options);
    return rows;
  }

  async getCouponUsage(startDate: string, endDate: string) {
    const query = `
      SELECT
        JSON_EXTRACT_SCALAR(payload, '$.couponCode') as coupon_code,
        COUNT(*) as usage_count,
        SUM(CAST(JSON_EXTRACT_SCALAR(payload, '$.discountAmount') AS INT64)) / 100.0 as total_discount_inr
      FROM \`${projectId}.${datasetId}.${tableId}\`
      WHERE event_type = 'order_completed'
        AND JSON_EXTRACT_SCALAR(payload, '$.couponCode') IS NOT NULL
        AND DATE(created_at) BETWEEN @startDate AND @endDate
      GROUP BY coupon_code
      ORDER BY usage_count DESC
    `;

    const options = {
      query,
      params: {
        startDate,
        endDate,
      },
    };

    const [rows] = await getBigQuery().query(options);
    return rows;
  }
}

