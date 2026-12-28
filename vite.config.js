// Mete el CSS dentro del HTML y precarga las tres tipografías de la portada
export default {
  plugins: [{
    name: 'css-en-linea',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html'];
      const nombres = Object.keys(bundle);
      html.source = html.source.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g, (_m, f) => {
        const css = bundle[f].source;
        delete bundle[f];
        return `<style>${css}</style>`;
      });
      const fuentes = nombres.filter((n) => /grenze(-gotisch)?-latin-\d00-normal.*\.woff2$/.test(n));
      html.source = html.source.replace('<style>', fuentes.map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin>`).join('') + '<style>');
    },
  }],
};
