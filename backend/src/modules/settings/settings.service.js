import prisma from '../../config/db.js';

const DEFAULT_SETTINGS = {
  id: 'default',
  depotName: 'Main Depot',
  currency: 'INR',
  distanceUnit: 'KILOMETERS',
};

const getOrCreateSettings = async () => {
  let settings = await prisma.orgSettings.findUnique({ where: { id: 'default' } });
  if (!settings) {
    settings = await prisma.orgSettings.create({ data: DEFAULT_SETTINGS });
  }
  return settings;
};

const getSettings = async () => getOrCreateSettings();

const updateSettings = async (data) => {
  await getOrCreateSettings();
  return prisma.orgSettings.update({
    where: { id: 'default' },
    data,
  });
};

export { getSettings, updateSettings };
