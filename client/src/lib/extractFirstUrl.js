const URL_PATTERN = /(?<![a-zA-Z0-9.-])(?:https?:\/\/|www\.)[^\s<>"'{}|\\^`]+|(?<![a-zA-Z0-9.-])(?:bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|t\.me|[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.(?:xyz|top|click|shop|loan|icu|com|in|org|net|gov\.in))\b[^\s<>"']*/i;

export function extractFirstUrl(text) {
  const match = typeof text === 'string' ? text.match(URL_PATTERN) : null;
  return match ? match[0].replace(/[.,!?;:]+$/, '') : '';
}
