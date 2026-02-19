import * as yup from 'yup';
import type { ServiceType } from '@/features/serviceLogs';

export const validationSchema = yup.object({
  providerId: yup.string().required('Provider ID is required'),
  serviceOrder: yup.string().required('Service order is required'),
  carId: yup.string().required('Car ID is required'),
  odometer: yup
    .number()
    .typeError('Odometer must be a number')
    .min(0, 'Odometer cannot be negative')
    .required('Odometer is required'),
  engineHours: yup
    .number()
    .typeError('Engine hours must be a number')
    .min(0, 'Engine hours cannot be negative')
    .required('Engine hours are required'),
  startDate: yup
    .string()
    .required('Start date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  endDate: yup
    .string()
    .required('End date is required')
    .test('is-after-start', 'End date must be after start date', function (value) {
      const { startDate } = this.parent;
      return !value || !startDate || new Date(value) >= new Date(startDate);
    }),
  type: yup
    .mixed<ServiceType>()
    .oneOf(['planned', 'unplanned', 'emergency'])
    .required('Service type is required'),
  serviceDescription: yup.string().required('Service description is required'),
});
