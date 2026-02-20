/**
 * gulpfile.js — Pipeline de build
 * `npm run dev`   → compila com sourcemaps + BrowserSync (live reload)
 * `npm run build` → compila com autoprefixer + cssnano (produção)
 */
const path = require("path");

const gulp = require("gulp");
const sass = require("gulp-sass")(require("sass"));
const sourcemaps = require("gulp-sourcemaps");
const postcss = require("gulp-postcss");
const autoprefixer = require("autoprefixer");
const cssnano = require("cssnano");
const browserSync = require("browser-sync").create();
const fs = require("fs/promises");

const paths = {
  html: {
    src: "src/**/*.html",
    dest: "dist/",
  },
  styles: {
    src: "src/assets/scss/styles.scss",
    watch: "src/assets/scss/**/*.scss",
    dest: "dist/assets/css/",
  },
  js: {
    src: "src/assets/js/**/*.js",
    dest: "dist/assets/js/",
  },
  img: {
    src: "src/assets/{img,img-lilac,img-pagamento}/**/*",
    base: "src/assets",
    dest: "dist/assets/",
  },
};

function clean() {
  return fs.rm("dist", { recursive: true, force: true });
}

function html() {
  return gulp.src(paths.html.src).pipe(gulp.dest(paths.html.dest)).pipe(browserSync.stream());
}

function stylesDev() {
  return gulp
    .src(paths.styles.src)
    .pipe(sourcemaps.init())
    .pipe(
      sass({
        includePaths: [path.resolve(__dirname, "src/assets/scss")],
        outputStyle: "expanded",
      }).on("error", sass.logError)
    )
    .pipe(postcss([autoprefixer()]))
    .pipe(sourcemaps.write("."))
    .pipe(gulp.dest(paths.styles.dest))
    .pipe(browserSync.stream());
}

function stylesBuild() {
  return gulp
    .src(paths.styles.src)
    .pipe(
      sass({
        includePaths: [path.resolve(__dirname, "src/assets/scss")],
        outputStyle: "expanded",
      }).on("error", sass.logError)
    )
    .pipe(postcss([autoprefixer(), cssnano()]))
    .pipe(gulp.dest(paths.styles.dest));
}

function js() {
  return gulp.src(paths.js.src).pipe(gulp.dest(paths.js.dest)).pipe(browserSync.stream());
}

function img() {
  return gulp
    .src(paths.img.src, { base: paths.img.base })
    .pipe(gulp.dest(paths.img.dest))
    .pipe(browserSync.stream());
}

function serve() {
  browserSync.init({
    server: {
      baseDir: "dist",
      index: "home.html",
    },
    open: false,
    notify: false,
  });

  gulp.watch(paths.html.src, html);
  gulp.watch(paths.styles.watch, stylesDev);
  gulp.watch(paths.js.src, js);
  gulp.watch(paths.img.src, img);
}

const dev = gulp.series(clean, gulp.parallel(html, stylesDev, js, img), serve);
const build = gulp.series(clean, gulp.parallel(html, stylesBuild, js, img));

exports.clean = clean;
exports.dev = dev;
exports.build = build;


