FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
# Next pulls in its optional test peer even with dev dependencies omitted.
# The production server runs the precompiled build without SWC.
# Build better-sqlite3 locally if its native prebuild isn't available.
RUN apk add --no-cache --virtual .build-deps python3 make g++ && \
    npm ci --omit=dev --no-audit --no-fund && \
    apk del .build-deps && \
    rm -rf /root/.npm node_modules/@playwright node_modules/playwright node_modules/playwright-core node_modules/@next/swc-*

# Copy built assets and necessary files from builder
COPY ./.next ./.next
COPY ./dist ./dist
COPY ./public ./public
COPY ./next.config.js ./next.config.js

EXPOSE 3000

ARG NEXT_PUBLIC_ASSET_PREFIX
ENV NODE_ENV=production NEXT_PUBLIC_ASSET_PREFIX=$NEXT_PUBLIC_ASSET_PREFIX
