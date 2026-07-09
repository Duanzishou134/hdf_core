const fs = require('fs');
const path = require('path');
const TMP = 'D:/driver/drivers_hdf_core-master/.understand-anything/tmp';
const INTER = 'D:/driver/drivers_hdf_core-master/.understand-anything/intermediate';
function L(p){return JSON.parse(fs.readFileSync(p,'utf8'));}
function S(p,d){fs.writeFileSync(p,JSON.stringify(d,null,2),'utf8');}

const chipNames = {asr:'ASR',bes:'BES',gr5xx:'GR5xx',stm32f4xx:'STM32F4xx',wm:'WM',imx8mm:'i.MX8MM'};

function getChip(fl){
  if(fl.includes('_asr'))return'asr'; if(fl.includes('_bes'))return'bes';
  if(fl.includes('_gr5xx'))return'gr5xx'; if(fl.includes('_stm32f4xx'))return'stm32f4xx';
  if(fl.includes('_wm'))return'wm'; if(fl.includes('mipi_drm_imx8mm'))return'imx8mm';
  return'';
}

function getChip(fl){if(fl.includes("_asr"))return"asr";if(fl.includes("_bes"))return"bes";if(fl.includes("_gr5xx"))return"gr5xx";if(fl.includes("_stm32f4xx"))return"stm32f4xx";if(fl.includes("_wm"))return"wm";if(fl.includes("mipi_drm_imx8mm"))return"imx8mm";return"";}
const CN={asr:"ASR",bes:"BES",gr5xx:"GR5xx",stm32f4xx:"STM32F4xx",wm:"WM",imx8mm:"i.MX8MM"};
function devType(fp){if(fp.includes("/gpio"))return"gpio";if(fp.includes("/i2c"))return"i2c";if(fp.includes("/spi"))return"spi";if(fp.includes("/uart"))return"uart";if(fp.includes("/pwm"))return"pwm";if(fp.includes("/watchdog"))return"watchdog";if(fp.includes("/mipi_dsi"))return"mipi-dsi";if(fp.includes("/can"))return"can";return"";}
