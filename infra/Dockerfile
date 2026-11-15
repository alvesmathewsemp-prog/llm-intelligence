FROM node:22-alpine
WORKDIR /app
COPY core/ ./core/
COPY scripts/ ./scripts/
COPY config/ ./config/
RUN mkdir -p /app/data && chown -R node:node /app
USER node
ENV LIR_HOST=0.0.0.0 LIR_PORT=8787
EXPOSE 8787
CMD ["node", "scripts/server.mjs"]
