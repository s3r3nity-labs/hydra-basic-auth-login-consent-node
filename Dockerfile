# Build: TypeScript -> dist/
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS build
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci --silent
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Run: production dependencies, compiled code, templates and static files only
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
ENV NODE_ENV=production
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --silent && npm cache clean --force
COPY --from=build /usr/src/app/dist ./dist
COPY views ./views
COPY public ./public

# Profile store (mount a volume here) and the poste.io export (read-only mount)
RUN mkdir -p /data /claims && chown node:node /data

# Unprivileged user that comes with the node image
USER node
EXPOSE 3000
CMD ["node", "dist/app.js"]
