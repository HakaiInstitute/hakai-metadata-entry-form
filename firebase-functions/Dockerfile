FROM node:lts-alpine AS app-env

# Install Python and Java. Root is needed for the package manager and the global npm
# install; the emulator downloads happen further down, after dropping privileges.
RUN apk add --no-cache python3 py3-pip openjdk11-jre bash && \
    npm install -g firebase-tools && \
    rm -rf /var/cache/apk/*

WORKDIR /app

ADD ./entrypoint.sh /app/entrypoint.sh
RUN chmod 755 entrypoint.sh && chown -R node:node /app

# node is the unprivileged user the base image already provides. Pre-cache the
# emulators *after* switching to it, so the downloads land in that user's own
# ~/.cache/firebase instead of root's, where they would be unreadable at run time.
USER node

RUN firebase setup:emulators:database && \
    firebase setup:emulators:firestore && \
    firebase setup:emulators:pubsub && \
    firebase setup:emulators:storage && \
    firebase setup:emulators:ui

ENTRYPOINT ["./entrypoint.sh"]
