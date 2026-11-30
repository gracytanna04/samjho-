# Samjho: one image that builds and serves the app on port 3000.
# No secret keys are needed: without SARVAM_API_KEY the app runs in clearly labelled demo mode.
FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Install dependencies first (cached unless package files change).
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Build the production app.
COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "3000"]
