/** Autores das fotos em public/produtos, todas do Wikimedia Commons (redimensionadas). */
const COMMONS = 'https://commons.wikimedia.org/wiki/File:';

const CREDITS = {
  'logitech-mx-master-3s-1': ['Hayden Schiff', 'CC BY 4.0', 'Logitech_MX_Master_3S_HS18.jpg'],
  'logitech-mx-master-3s-2': ['Hayden Schiff', 'CC BY 4.0', 'Logitech_MX_Master_3S_HS10.jpg'],
  'logitech-mx-master-3s-3': ['Hayden Schiff', 'CC BY 4.0', 'Logitech_MX_Master_3S_HS13.jpg'],
  'keychron-k8-1': ['Triple-green', 'CC BY 2.0', 'Keychron_K8_Non-Backlight_Wireless_Mechanical_Keyboard_-_52772912798.jpg'],
  'keychron-k8-2': ['Triple-green', 'CC BY 2.0', 'Keychron_K8_Non-Backlight_Wireless_Mechanical_Keyboard_-_52766711146.jpg'],
  'sony-wh-1000xm3-1': ['digitalpush.net', 'CC BY 4.0', 'Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg'],
  'sony-wh-1000xm3-2': ['digitalpush.net', 'CC BY 4.0', 'Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.4.jpg'],
  'sony-wh-1000xm3-3': ['digitalpush.net', 'CC BY 4.0', 'Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.jpg'],
  'apple-watch-ultra-2': ['Pangalau', 'CC BY-SA 4.0', 'Apple_Watch_Ultra_2.jpg'],
  'macbook-pro-13-m1': ['DYVER', 'CC BY-SA 4.0', 'Macbook_Pro_13%22_M1_2020.jpg'],
  'iphone-16-pro-max': ['Padgriffin', 'CC BY 4.0', 'IPhone_16_Pro_Max_Desert_Titanium_Rear.png'],
};

/** Crédito da foto a partir da URL, ou null se ela não for do acervo da loja. */
export function getPhotoCredit(imageUrl = '') {
  const credit = CREDITS[imageUrl.match(/\/produtos\/([\w-]+)\.webp$/)?.[1]];
  if (!credit) return null;
  const [author, license, file] = credit;
  return { author, license, source: COMMONS + file };
}
