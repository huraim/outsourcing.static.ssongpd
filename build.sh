#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$ROOT_DIR/.." && pwd)"
RAILS_LEGACY="$REPO_ROOT/1_RailsLegacy"
SASS_DIR="$ROOT_DIR/dart-sass"
SASS_BIN="$SASS_DIR/sass"

download_dart_sass() {
  if [[ -x "$SASS_BIN" ]]; then
    return
  fi

  local sass_version="1.77.8"
  local arch
  arch="$(uname -m)"
  local platform="linux-x64"
  if [[ "$arch" == "aarch64" || "$arch" == "arm64" ]]; then
    platform="linux-arm64"
  fi

  mkdir -p "$SASS_DIR"
  local archive_name="dart-sass-${sass_version}-${platform}.tar.gz"
  local download_url="https://github.com/sass/dart-sass/releases/download/${sass_version}/${archive_name}"

  echo "dart-sass 다운로드: $download_url"
  curl -fsSL "$download_url" -o "/tmp/${archive_name}"
  tar -xzf "/tmp/${archive_name}" -C "$SASS_DIR" --strip-components=1
  rm -f "/tmp/${archive_name}"
}

copy_assets() {
  echo "에셋 복사 중..."

  mkdir -p "$ROOT_DIR/assets/images/home/ssongpd"
  mkdir -p "$ROOT_DIR/assets/icons"
  mkdir -p "$ROOT_DIR/assets/fonts/NanumSquare"
  mkdir -p "$ROOT_DIR/assets/images/layouts/footer"

  cp -r "$RAILS_LEGACY/app/assets/images/home/ssongpd/." "$ROOT_DIR/assets/images/home/ssongpd/"
  cp -r "$RAILS_LEGACY/public/images/home/ssongpd/." "$ROOT_DIR/assets/images/home/ssongpd/"

  cp "$RAILS_LEGACY/public/icon/logo_full_white.svg" "$ROOT_DIR/assets/icons/"
  cp "$RAILS_LEGACY/public/icon/logo_full.png" "$ROOT_DIR/assets/icons/" 2>/dev/null || true
  cp "$RAILS_LEGACY/public/icon/logo_full_ssongpd.svg" "$ROOT_DIR/assets/icons/"
  cp "$RAILS_LEGACY/public/icon/mobile_menu_logo_full_white.svg" "$ROOT_DIR/assets/icons/"
  cp "$RAILS_LEGACY/public/icon/service_remote_logo_mewpot.svg" "$ROOT_DIR/assets/icons/"
  cp "$RAILS_LEGACY/public/icon/gnb_building_img.svg" "$ROOT_DIR/assets/icons/" 2>/dev/null || true
  cp "$RAILS_LEGACY/public/icon/gnb_volume_default.svg" "$ROOT_DIR/assets/icons/" 2>/dev/null || true
  cp "$RAILS_LEGACY/public/icon/gnb_volume_active.svg" "$ROOT_DIR/assets/icons/" 2>/dev/null || true
  cp "$RAILS_LEGACY/public/icon/gnb_volume_active_mute.svg" "$ROOT_DIR/assets/icons/" 2>/dev/null || true
  cp "$RAILS_LEGACY/public/icon/arrow-down.svg" "$ROOT_DIR/assets/icons/"
  cp "$RAILS_LEGACY/public/icon/global_lang_img.svg" "$ROOT_DIR/assets/icons/" 2>/dev/null || true
  cp "$RAILS_LEGACY/public/icon/btn_depth_arrow.svg" "$ROOT_DIR/assets/icons/" 2>/dev/null || true
  cp "$RAILS_LEGACY/public/icon/favicon_256.png" "$ROOT_DIR/assets/icons/"

  cp -r "$RAILS_LEGACY/public/images/index/footer/social_icons/"* "$ROOT_DIR/assets/images/layouts/footer/"
  cp "$RAILS_LEGACY/public/images/layouts/footer/koscap_ci.png" "$ROOT_DIR/assets/images/layouts/footer/" 2>/dev/null || \
    cp "$RAILS_LEGACY/public/images/index/footer/social_icons/koscap_ci.png" "$ROOT_DIR/assets/images/layouts/footer/" 2>/dev/null || true

  cp "$RAILS_LEGACY/public/fonts/NanumSquare/"*.{woff,ttf,eot} "$ROOT_DIR/assets/fonts/NanumSquare/" 2>/dev/null || true
}

fix_css_urls() {
  local css_file="$1"
  sed -i \
    -e 's|url(/fonts/NanumSquare/|url(../assets/fonts/NanumSquare/|g' \
    -e 's|url("/images/|url("../assets/images/|g' \
    -e "s|url('/images/|url('../assets/images/|g" \
    -e 's|url(/images/|url(../assets/images/|g' \
    -e 's|url("/icon/|url("../assets/icons/|g' \
    -e "s|url('/icon/|url('../assets/icons/|g" \
    -e 's|url(/icon/|url(../assets/icons/|g' \
    "$css_file"
}

compile_scss() {
  echo "SCSS 컴파일 중..."
  mkdir -p "$ROOT_DIR/css"

  "$SASS_BIN" "$ROOT_DIR/scss/ssongpd.scss" "$ROOT_DIR/css/ssongpd.css" --style=compressed --no-source-map
  "$SASS_BIN" "$ROOT_DIR/scss/livepl.scss" "$ROOT_DIR/css/livepl.css" --style=compressed --no-source-map

  fix_css_urls "$ROOT_DIR/css/ssongpd.css"
  fix_css_urls "$ROOT_DIR/css/livepl.css"
}

assemble_html() {
  echo "HTML 조립 중..."

  local head_common
  head_common="$(cat "$ROOT_DIR/partials/head-common.html")"
  local gnb_header
  gnb_header="$(cat "$ROOT_DIR/partials/gnb-header.html")"
  local gnb_mobile
  gnb_mobile="$(cat "$ROOT_DIR/partials/gnb-mobile.html")"
  local footer
  footer="$(cat "$ROOT_DIR/partials/footer.html")"

  local head_ssongpd_meta
  head_ssongpd_meta="$(cat "$ROOT_DIR/partials/head-ssongpd-meta.html")"
  local head_livepl_meta
  head_livepl_meta="$(cat "$ROOT_DIR/partials/head-livepl-meta.html")"

  {
    echo "$head_common"
    echo "$head_ssongpd_meta"
    echo '</head>'
    echo '<body>'
    echo "$gnb_header"
    echo "$gnb_mobile"
    echo '<div id="content">'
    cat "$ROOT_DIR/pages/ssongpd-body.html"
    echo '</div>'
    echo "$footer"
    echo '<script src="js/main.js"></script>'
    echo '</body></html>'
  } > "$ROOT_DIR/index.html"

  {
    echo "$head_common"
    echo "$head_livepl_meta"
    echo '</head>'
    echo '<body>'
    echo "$gnb_header"
    echo "$gnb_mobile"
    echo '<div id="content">'
    cat "$ROOT_DIR/pages/livepl-body.html"
    echo '</div>'
    echo "$footer"
    echo '<script src="js/main.js"></script>'
    echo '</body></html>'
  } > "$ROOT_DIR/livepl.html"
}

download_dart_sass
copy_assets
compile_scss
assemble_html

echo "완료: $ROOT_DIR/index.html, $ROOT_DIR/livepl.html"
