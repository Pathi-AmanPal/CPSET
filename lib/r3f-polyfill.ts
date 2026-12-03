import React from 'react';

// Polyfill React 19 internals for @react-three/fiber v8 compatibility in Next.js 16
const g = (typeof window !== 'undefined' ? window : globalThis) as any;
const reactObj = g.React || React;
if (reactObj) {
  if (!reactObj.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED) {
    reactObj.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED =
      reactObj.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS || {};
  }
  const secret = reactObj.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
  const client = reactObj.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS || {};
  if (secret && typeof secret === 'object') {
    if (!secret.ReactCurrentOwner) {
      secret.ReactCurrentOwner = client.ReactCurrentOwner || { current: null };
    }
    if (!secret.ReactCurrentDispatcher) {
      secret.ReactCurrentDispatcher = client.ReactCurrentDispatcher || { current: null };
    }
    if (!secret.ReactCurrentBatchConfig) {
      secret.ReactCurrentBatchConfig = client.ReactCurrentBatchConfig || { transition: null };
    }
  }
}

