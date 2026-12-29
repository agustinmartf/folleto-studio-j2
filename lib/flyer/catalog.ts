import type { Product } from './types'

type CatalogEntry = Omit<Product, 'id' | 'imageUrl'> & { ean13: string }

const entries: CatalogEntry[] = [
  {
    ean13: '7622201735296', brand: "Oreo", name: "Galletas",
    variety: "Original", category: "Galletas",
    packaging: 'paquete', netContent: 118, unit: 'gr',
  },
  {
    ean13: '7622202049033', brand: "Oreo", name: "Galletas",
    variety: "Chocolate", category: "Galletas",
    packaging: 'paquete', netContent: 118, unit: 'gr',
  },
  {
    ean13: '7622202049057', brand: "Oreo", name: "Galletas",
    variety: "Frutilla", category: "Galletas",
    packaging: 'paquete', netContent: 118, unit: 'gr',
  },
  {
    ean13: '7790040143227', brand: "Chocolinas", name: "Galletas",
    variety: "Original", category: "Galletas",
    packaging: 'paquete', netContent: 170, unit: 'gr',
  },
  {
    ean13: '7790070318343', brand: "Lucchetti", name: "Fideos",
    variety: "Codito", category: "Pastas",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790070336026', brand: "Lucchetti", name: "Fideos",
    variety: "Tirabuzón N° 34", category: "Pastas",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790070336118', brand: "Lucchetti", name: "Fideos",
    variety: "Tallarín N° 5", category: "Pastas",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790070336149', brand: "Lucchetti", name: "Fideos",
    variety: "Mostachol N° 51", category: "Pastas",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790070336361', brand: "Lucchetti", name: "Fideos",
    variety: "Penne Rigate N° 45", category: "Pastas",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790070336385', brand: "Lucchetti", name: "Fideos",
    variety: "Spaghetti", category: "Pastas",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790070433114', brand: "Gallo Oro", name: "Arroz Parboil",
    variety: "Tipo largo fino", category: "Arroz",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790070562180', brand: "Blancaflor", name: "Harina",
    variety: "Leudante", category: "Harinas",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790150006320', brand: "La Virginia", name: "Café molido",
    variety: "Torrado equilibrado", category: "Infusiones",
    packaging: 'paquete', netContent: 250, unit: 'gr',
  },
  {
    ean13: '7790150006351', brand: "La Virginia", name: "Café molido",
    variety: "Torrado equilibrado", category: "Infusiones",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790199000051', brand: "Morixe", name: "Harina",
    variety: "Leudante", category: "Harinas",
    packaging: 'paquete', netContent: 1, unit: 'kg',
  },
  {
    ean13: '7790199604273', brand: "Morixe", name: "Harina",
    variety: "Para pizzas caseras", category: "Harinas",
    packaging: 'paquete', netContent: 1, unit: 'kg',
  },
  {
    ean13: '7790290101602', brand: "Branca", name: "Fernet",
    variety: "Clásico", category: "Bebidas con alcohol",
    packaging: 'botella', netContent: 750, unit: 'ml',
  },
  {
    ean13: '7790387013504', brand: "Taragüí", name: "Yerba mate",
    variety: "Sin palo", category: "Infusiones",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7790398100071', brand: "La Paulina", name: "Manteca",
    variety: "Clásica", category: "Lácteos",
    packaging: 'barra', netContent: 100, unit: 'gr',
  },
  {
    ean13: '7790550022234', brand: "Cabrales", name: "Café molido",
    variety: "Tostado Súper", category: "Café",
    packaging: 'paquete', netContent: 250, unit: 'gr',
  },
  {
    ean13: '7790742335500', brand: "La Serenísima", name: "Leche larga vida",
    variety: "Clásica 3%", category: "Lácteos",
    packaging: 'botella', netContent: 1, unit: 'lt',
  },
  {
    ean13: '7790742335609', brand: "La Serenísima", name: "Leche larga vida",
    variety: "Liviana", category: "Lácteos",
    packaging: 'botella', netContent: 1, unit: 'lt',
  },
  {
    ean13: '7790742335807', brand: "La Serenísima", name: "Leche larga vida",
    variety: "Con hierro", category: "Lácteos",
    packaging: 'botella', netContent: 1, unit: 'lt',
  },
  {
    ean13: '7790742358509', brand: "La Serenísima", name: "Leche larga vida",
    variety: "Prebióticos", category: "Lácteos",
    packaging: 'botella', netContent: 1, unit: 'lt',
  },
  {
    ean13: '7790895000997', brand: "Coca Cola", name: "Gaseosa",
    variety: "Original", category: "Bebidas sin alcohol",
    packaging: 'botella', netContent: 2.25, unit: 'lt',
  },
  {
    ean13: '7790895003288', brand: "Aquarius", name: "Agua saborizada",
    variety: "Pomelo", category: "Bebidas sin alcohol",
    packaging: 'botella', netContent: 2.25, unit: 'lt',
  },
  {
    ean13: '7790895003301', brand: "Aquarius", name: "Agua saborizada",
    variety: "Manzana", category: "Bebidas sin alcohol",
    packaging: 'botella', netContent: 2.25, unit: 'lt',
  },
  {
    ean13: '7790895003325', brand: "Aquarius", name: "Agua saborizada",
    variety: "Naranja", category: "Bebidas sin alcohol",
    packaging: 'botella', netContent: 2.25, unit: 'lt',
  },
  {
    ean13: '7790895004971', brand: "Aquarius", name: "Agua saborizada",
    variety: "Pomelo rosado", category: "Bebidas sin alcohol",
    packaging: 'botella', netContent: 2.25, unit: 'lt',
  },
  {
    ean13: '7790895648014', brand: "Schweppes", name: "Agua tónica",
    variety: "Original", category: "Bebidas sin alcohol",
    packaging: 'botella', netContent: 1.5, unit: 'lt',
  },
  {
    ean13: '7790950000160', brand: "Gancia", name: "Aperitivo",
    variety: "Original", category: "Bebidas con alcohol",
    packaging: 'botella', netContent: 950, unit: 'ml',
  },
  {
    ean13: '7791250002267', brand: "Gordon's", name: "Gin",
    variety: "London Dry Gin", category: "Bebidas con alcohol",
    packaging: 'botella', netContent: 700, unit: 'ml',
  },
  {
    ean13: '7791564012488', brand: "Adler", name: "Queso",
    variety: "Jamón", category: "Lácteos",
    packaging: 'caja', netContent: 100, unit: 'gr',
  },
  {
    ean13: '7791564012501', brand: "Adler", name: "Queso",
    variety: "Fontina", category: "Lácteos",
    packaging: 'caja', netContent: 100, unit: 'gr',
  },
  {
    ean13: '7791564012525', brand: "Adler", name: "Queso",
    variety: "Salame", category: "Lácteos",
    packaging: 'caja', netContent: 100, unit: 'gr',
  },
  {
    ean13: '7791866001203', brand: "Natura", name: "Mayonesa",
    variety: "Original", category: "Aderezos",
    packaging: 'doypack', netContent: 250, unit: 'gr',
  },
  {
    ean13: '7791866004211', brand: "Natura", name: "Mostaza",
    variety: "Original", category: "Aderezos",
    packaging: 'doypack', netContent: 250, unit: 'gr',
  },
  {
    ean13: '7792798003709', brand: "Corona", name: "Cerveza",
    variety: "Original", category: "Bebidas con alcohol",
    packaging: 'botella', netContent: 330, unit: 'ml',
  },
  {
    ean13: '7792798013999', brand: "Quilmes", name: "Cerveza",
    variety: "Bajocero", category: "Bebidas con alcohol",
    packaging: 'botella', netContent: 1, unit: 'lt',
  },
  {
    ean13: '7792900000138', brand: "Dos Anclas", name: "Sal Fina",
    variety: "Original", category: "Condimentos",
    packaging: 'caja', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7793147571283', brand: "Heineken", name: "Cerveza",
    variety: "Original", category: "Bebidas con alcohol",
    packaging: 'lata', netContent: 710, unit: 'ml',
  },
  {
    ean13: '7793344904013', brand: "Elegante", name: "Rollo de Cocina",
    variety: "Hoja Simple", category: "Limpieza",
    packaging: 'paquete', netContent: 3, unit: 'un',
  },
  {
    ean13: '7793704000911', brand: "Playadito", name: "Yerba mate",
    variety: "Suave", category: "Infusiones",
    packaging: 'paquete', netContent: 500, unit: 'gr',
  },
  {
    ean13: '7793704000928', brand: "Playadito", name: "Yerba mate",
    variety: "Suave", category: "Infusiones",
    packaging: 'paquete', netContent: 1, unit: 'kg',
  },
  {
    ean13: '7794450000781', brand: "Álamos", name: "Vino",
    variety: "Malbec", category: "Vinos",
    packaging: 'botella', netContent: 750, unit: 'ml',
  },
  {
    ean13: '7794450000804', brand: "Álamos", name: "Vino",
    variety: "Chardonnay", category: "Vinos",
    packaging: 'botella', netContent: 750, unit: 'ml',
  },
  {
    ean13: '7798128002138', brand: "Cachafaz", name: "Galletas",
    variety: "Orgánicas Avena y Miel", category: "Galletas",
    packaging: 'paquete', netContent: 170, unit: 'gr',
  },
  {
    ean13: '7798146138185', brand: "Heinz", name: "Mayonesa",
    variety: "Clásica", category: "Aderezos",
    packaging: 'doypack', netContent: 200, unit: 'gr',
  },
  {
    ean13: '7798151953377', brand: "King", name: "Maní tostado",
    variety: "Sin piel", category: "Snacks",
    packaging: 'paquete', netContent: 100, unit: 'gr',
  },
  {
    ean13: '7798151953384', brand: "King", name: "Maní tostado",
    variety: "Salado sin piel", category: "Snacks",
    packaging: 'paquete', netContent: 100, unit: 'gr',
  },
  {
    ean13: '7891136057029', brand: "Aperol", name: "Aperitivo",
    variety: "Original", category: "Bebidas con alcohol",
    packaging: 'botella', netContent: 750, unit: 'ml',
  },
]

export const PRODUCTS: Product[] = entries.map((product) => ({
  ...product,
  id: product.ean13,
  imageUrl: `/products/${product.ean13}.png`,
}))
