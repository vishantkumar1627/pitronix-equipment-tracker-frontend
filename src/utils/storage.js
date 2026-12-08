export {
  clearAllEquipmentRecords,
  createEquipmentRecord,
  deleteEquipmentRecord,
  generateEquipmentId,
  isSerialNumberUnique,
  isValidRecordShape,
  loadEquipmentRecords as loadEquipment,
  resetCorruptedEquipmentStorage,
  restoreEquipmentRecord,
  saveEquipmentRecords as saveEquipment,
  seedSampleEquipmentRecords,
  updateEquipmentRecord,
} from '../services/equipmentStorage';
