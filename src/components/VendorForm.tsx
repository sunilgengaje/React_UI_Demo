import React, { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  Rating
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const defaultForm = {
  // 1. Basic Vendor Information
  vendorId: '',
  vendorCode: '',
  vendorName: '',
  contactPersonName: '',
  vendorType: '',
  status: 'Active',
  // 2. Contact Details
  mobileNumber: '',
  alternateMobile: '',
  emailId: '',
  whatsappNumber: '',
  website: '',
  // 3. Address Details
  addressLine1: '',
  addressLine2: '',
  city: '',
  district: '',
  state: '',
  pincode: '',
  country: 'India',
  // 4. GST & Legal Details
  gstNumber: '',
  panNumber: '',
  businessType: '',
  gstRegistered: '',
  hsnCategory: '',
  // 5. Banking & Payment Details
  bankName: '',
  accountHolderName: '',
  accountNumber: '',
  ifscCode: '',
  upiId: '',
  preferredPaymentMode: '',
  // 6. Credit & Financial Settings
  creditLimit: '',
  creditDays: '',
  openingBalance: '',
  balanceType: '',
  interestApplicable: '',
  // 7. Product & Supply Details
  productCategories: '',
  brandSupplied: '',
  minimumOrderQty: '',
  priceRange: '',
  deliveryTimeDays: '',
  returnPolicy: '',
  replacementDays: '',
  // 8. Purchase & History Tracking (readonly)
  lastPurchaseDate: '',
  totalPurchaseAmount: '',
  pendingAmount: '',
  lastPaymentDate: '',
  totalBills: '',
  // 9. Documents
  gstCertificateFile: null,
  panCardFile: null,
  cancelChequeFile: null,
  agreementFile: null,
  // 10. Notes & Rating
  remarks: '',
  rating: 0,
  preferredVendor: false,
};

const vendorTypes = ['Wholesaler', 'Manufacturer', 'Distributor'];
const statusOptions = ['Active', 'Inactive'];
const businessTypes = ['Proprietorship', 'Partnership', 'Pvt Ltd'];
const hsnCategories = ['Cloth', 'Garments'];
const paymentModes = ['Cash', 'UPI', 'NEFT', 'Cheque'];
const balanceTypes = ['Debit', 'Credit'];
const priceRanges = ['Low', 'Medium', 'Premium'];

const VendorForm: React.FC = () => {
  const [form, setForm] = useState(defaultForm);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSelectChange = (e: React.ChangeEvent<{ name?: string; value: unknown }>) => {
    const name = e.target.name as string;
    setForm(f => ({ ...f, [name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    setForm(f => ({ ...f, [name]: files && files[0] }));
  };

  const handleRatingChange = (_: any, value: number | null) => {
    setForm(f => ({ ...f, rating: value || 0 }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Validation & API integration
    alert('Vendor form submitted!');
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 800, mx: 'auto', p: 2 }}>
      <Typography variant="h4" gutterBottom>Vendor Registration</Typography>
      {/* Add the rest of the form structure here */}
    </Box>
  );
};

export default VendorForm;
