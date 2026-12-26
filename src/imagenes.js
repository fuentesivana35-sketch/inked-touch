// Carga de imágenes con espacio temporal identificado si alguna falta
export function ponerImagen(img, nombre) {
  const caja = img.parentElement;
  caja.classList.remove('pendiente');
  img.onerror = () => {
    caja.classList.add('pendiente');
    caja.dataset.pendiente = `Imagen pendiente: ${nombre}`;
  };
  img.decoding = 'async';
  img.srcset = `/img/${nombre}-600.webp 600w, /img/${nombre}.webp 1000w`;
  img.sizes = img.dataset.sizes || '(max-width: 800px) 100vw, 50vw';
  img.src = `/img/${nombre}.webp`;
}
