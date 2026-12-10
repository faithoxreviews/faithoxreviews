/**
 * Escapes HTML special characters for safe interpolation into transactional email templates.
 */
export function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>'"]/g, (tag) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  }[tag]));
}

/**
 * Builds the standardized Faithox Reviews Resend email payload for verified purchase review requests.
 */
export function buildReviewRequestEmailPayload({
  to,
  customerName,
  productName,
  storeName,
  reviewToken,
}) {
  const safeCustomerName = (customerName || 'there').trim() || 'there';
  const safeProductName = (productName || 'your recent purchase').trim() || 'your recent purchase';
  const safeStoreName = (storeName || 'our store').trim() || 'our store';
  const safeSubject = `How was your ${safeProductName}?`.replace(/[\r\n]+/g, ' ');
  const reviewUrl = `https://www.faithoxreviews.com/postareviewguest.html?token=${encodeURIComponent(reviewToken)}`;

  const safeCustomerHtml = escapeHTML(safeCustomerName);
  const safeProductHtml = escapeHTML(safeProductName);
  const safeStoreHtml = escapeHTML(safeStoreName);

  return {
    from: 'Faithox Reviews <reviews@faithoxreviews.com>',
    reply_to: 'reviews@faithoxreviews.com',
    to,
    subject: safeSubject,
    text: `Hi ${safeCustomerName},\n\nThank you for your recent purchase of ${safeProductName}!\n\nAs a verified customer, we would love to hear your feedback. Your review helps other shoppers make informed decisions.\n\nWrite a Review:\n${reviewUrl}\n\n---\nSent via Faithox Reviews on behalf of ${safeStoreName}.\nYou received this transactional email regarding your recent verified order.`,
    html: `
                                        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 560px; margin: 0 auto; padding: 24px;">
                                            <p style="margin-top: 0;">Hi ${safeCustomerHtml},</p>
                                            <p>Thank you for your recent purchase of <strong>${safeProductHtml}</strong>!</p>
                                            <p>As a verified customer, we would love to hear your feedback. Your review helps other shoppers make informed decisions.</p>
                                            <p style="margin: 28px 0;">
                                                <!-- SECURE LINK: Only uses the unique token -->
                                                <a href="${reviewUrl}" style="display: inline-block; padding: 12px 28px; background-color: #0f172a; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
                                                    Write a Review
                                                </a>
                                            </p>
                                            <p style="font-size: 13px; color: #64748b; margin-top: 24px;">
                                                Or open this link directly in your browser:<br>
                                                <a href="${reviewUrl}" style="color: #2563eb; word-break: break-all;">${reviewUrl}</a>
                                            </p>
                                            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0;">
                                            <p style="font-size: 12px; color: #94a3b8; margin: 0;">
                                                Sent via <strong>Faithox Reviews</strong> on behalf of <strong>${safeStoreHtml}</strong>.<br>
                                                You received this transactional email regarding your recent verified order.
                                            </p>
                                        </div>
                                    `,
    headers: {
      'X-Entity-Ref-ID': reviewToken,
    },
  };
}
