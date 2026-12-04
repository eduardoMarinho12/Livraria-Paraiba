import { useEffect, useState } from 'react';

export default function BookCover({ product, alt = '', className, fallback = null }) {
  const localCover = `/covers/book-${product.id}.jpg`;
  const preferredCover = product.imagem || localCover;
  const [source, setSource] = useState(preferredCover);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSource(product.imagem || localCover);
    setFailed(false);
  }, [product.id, product.imagem]);

  if (failed) return fallback;

  return <img className={className} src={source} alt={alt} loading="lazy" onError={() => {
    if (source !== localCover) setSource(localCover);
    else setFailed(true);
  }} />;
}
