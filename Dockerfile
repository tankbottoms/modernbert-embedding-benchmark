FROM oven/bun:1.1-alpine

WORKDIR /app

# Copy package files
COPY package.json bun.lockb* ./

# Install dependencies
RUN bun install --frozen-lockfile || bun install

# Copy source code
COPY src ./src

# Generate sample files
RUN bun run src/generate-samples.ts

# Run the embedding and search application
CMD ["bun", "run", "src/index.ts"]
