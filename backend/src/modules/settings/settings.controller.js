import { sendSuccess } from '../../utils/response.js';
import * as settingsService from './settings.service.js';

const getSettings = async (_req, res) => {
  const settings = await settingsService.getSettings();
  sendSuccess(res, settings);
};

const updateSettings = async (req, res) => {
  const settings = await settingsService.updateSettings(req.body);
  sendSuccess(res, settings, 'Settings updated');
};

export { getSettings, updateSettings };
