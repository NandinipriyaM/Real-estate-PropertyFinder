FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./

# Install ALL dependencies for build
RUN npm install

COPY . .

RUN npm run build

# ---- Production stage ----
FROM node:18-alpine

WORKDIR /app

RUN npm install -g serve

# Copy only built files from builder
COPY --from=builder /app/dist ./dist

EXPOSE 3006

CMD ["serve", "-s", "dist", "-l", "3006", "--no-clipboard", "--no-port-switching"]