FROM python:3.12-slim

# --no-install-recommends keeps git's suggested extras out of the image. git Recommends
# ca-certificates, which the HTTPS clone below needs, but python:3.12-slim already ships
# it, so the clone still works.
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    && rm -rf /var/lib/apt/lists/*

# Pinned rather than :latest - an unpinned tag is neither reproducible nor something
# you can audit after the fact. Matches the uv_build floor in the root pyproject.toml.
COPY --from=ghcr.io/astral-sh/uv:0.13.9 /uv /uvx /bin/

WORKDIR /usr/src/app

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    VIRTUAL_ENV=/usr/src/app/.venv \
    PATH="/usr/src/app/.venv/bin:$PATH"

# Cache dependency installation separately from application source changes.
# --locked fails if uv.lock is out of date with pyproject.toml.
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

EXPOSE 8000

COPY . .

RUN mkdir ./xml && git clone --depth 1 --branch main --single-branch https://github.com/HakaiInstitute/hakai-metadata-entry-form-files.git ./xml

# Run as a non-root user. The app writes the generated files into ./xml and runs git
# there, so it needs to own the tree; HOME has to be real too, because git wants
# somewhere to resolve ~/.gitconfig.
#
# NOTE FOR DEPLOY: ./xml is a named volume (metadata:) that already exists and is owned
# by root from previous runs. Docker only seeds ownership on a *fresh* volume, so the
# existing one has to be chowned once or the generator cannot write or commit:
#
#   docker run --rm -v metadata:/v alpine chown -R 10001:10001 /v
RUN useradd --system --uid 10001 --create-home --home-dir /home/app app \
    && chown -R 10001:10001 /usr/src/app /home/app
ENV HOME=/home/app
USER app

CMD ["gunicorn", "--access-logfile", "-", "-b", "0.0.0.0:8000", "app:app"]
