// src/constants/cargaOptions.js
export const TIPOS_CARGA = [
  'Animales vivos',
  'Cargas generales',
  'Contenedores',
  'Granel',
  'Maquinarias',
  'Pelletizados'
]

// Subtipos por tipo
export const SUBTIPOS_POR_TIPO = {
  'Animales vivos': ['Cerdos', 'Caballos', 'Ovejas', 'Terneros', 'Toros', 'Vacas', 'Novillos', 'Otros'],
  'Cargas generales': [
    'Refrigerados', 'Congelados', 'Damasco', 'Botellas', 'Cajas', 'Garrafas',
    'Verduras', 'Agroquimicos', 'Fardos', 'Big bags', 'Bolsas'
  ],
  'Contenedores': ['40 pies', '20 pies', 'Otros'],
  'Granel': ['Liquidos', 'Solidos'],
  'Maquinarias': ['Automoviles', 'Tractores', 'Maquinaria amarilla', 'Otro'],
  'Pelletizados': ['Otro', 'Euro 1,20x0,80m', 'ISO', '1,20x1,00m']
}

// Unidades sugeridas (puedes ajustar a tu operación)
export const UNIDADES_MEDIDA = [
  'Ton', 'm³', 'Unidades', 'Kg', 'Litros'
]
