import React, { useState, useEffect } from 'react';
// Mock vendor list (replace with API data as needed)
const vendorList = [
  { id: 'VEND001', name: 'Vendor One' },
  { id: 'VEND002', name: 'Vendor Two' },
  { id: 'VEND003', name: 'Vendor Three' },
];
import Barcode from 'react-barcode';
import {
  Box,
  Button,
  TextField,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Chip,
  InputAdornment,
  Stack,
  Paper,
  Divider,
  Tooltip,
  Card,
  CardContent,
  CardHeader,
  IconButton
} from '@mui/material';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CategoryIcon from '@mui/icons-material/Category';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import NumbersIcon from '@mui/icons-material/Numbers';

interface AddProductFormProps {
  onSave: (product: any) => void;
  initialValues?: any;
  mode?: 'add' | 'edit';
}

const sizeOptions = [
  'XS','S','M','L','XL','XXL','2XL','3XL','4XL','5XL','6XL','7XL','8XL','9XL','10XL'
];

const AddProductForm: React.FC<AddProductFormProps> = ({
  onSave,
  initialValues,
  mode = 'add',
}) => {
  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<string>(vendorList[0]?.id || '');

  // ✅ ALL HOOKS INSIDE COMPONENT
  const [name, setName] = useState(initialValues?.name || '');
  const [category, setCategory] = useState(initialValues?.category || '');
  const [color, setColor] = useState(initialValues?.color || '#000000');
  const [purchasePrice, setPurchasePrice] = useState(initialValues?.purchasePrice || 0);
  const [price, setPrice] = useState(initialValues?.price || 0);
  const [originalPrice, setOriginalPrice] = useState(initialValues?.originalPrice || 0);
  const [discount, setDiscount] = useState(initialValues?.discount || 0);
  const [barcode, setBarcode] = useState(initialValues?.barcode || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [useSet, setUseSet] = useState(initialValues?.is_set ?? true);

  const [sets, setSets] = useState<string[]>(
    initialValues?.is_set ? initialValues?.sizes || [] : []
  );

  const [sizes, setSizes] = useState<{ [size: string]: number }>(() => {
    if (initialValues && !initialValues.is_set && Array.isArray(initialValues.sizes)) {
      const obj: { [key: string]: number } = {};
      initialValues.sizes.forEach((s: string) => (obj[s] = 1));
      return obj;
    }
    return {};
  });

  // ✅ Barcode auto-generation (add mode only)
  useEffect(() => {
    if (mode === 'edit') return;
    const catCode = (category || 'GENERIC')
      .replace(/\s+/g, '')
      .toUpperCase()
      .slice(0, 8);
    const ts = Math.floor(Date.now() / 1000);
    const rand = Math.floor(1000 + Math.random() * 9000);
    setBarcode(`${catCode}-${ts}-${rand}`);
  }, [category, mode]);

  const totalQuantity = useSet
    ? sets.length
    : Object.values(sizes).reduce((s, q) => s + (q || 0), 0);

  const handleSizeQtyChange = (size: string, qty: number) => {
    setSizes(prev => ({ ...prev, [size]: qty }));
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Helper: get access token (from localStorage, context, etc.)
  const getAccessToken = () => {
    return localStorage.getItem('access_token') || '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);


    let image_blob: string | undefined = undefined;
    if (imageFile) {
      // Read file as base64
      image_blob = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          // Remove data URL prefix if present
          const base64 = result.split(',')[1] || result;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
    }

    const payload: any = {
      name,
      category,
      color,
      purchasePrice,
      price,
      originalPrice,
      discount,
      barcode,
      description,
      is_set: useSet,
      sizes: useSet
        ? sets
        : Object.entries(sizes)
            .filter(([_, q]) => q > 0)
            .map(([s]) => s),
      vendorId: selectedVendor,
      ...(image_blob ? { image_blob } : {}),
    };

    try {
      const res = await fetch('http://localhost:1111/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAccessToken()}`,
        },
        body: JSON.stringify(payload),
      });
      const text = await res.text();
      let json;
      try {
        json = JSON.parse(text);
      } catch {
        json = null;
      }
      if (res.ok) {
        setSuccess('Product added successfully!');
        onSave(payload); // Optionally pass response
      } else {
        setError(json?.detail || text || 'Failed to add product');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  // ✅ RETURN INSIDE COMPONENT
  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', borderRadius: 4, boxShadow: 6 }}>
      <CardHeader
        title={mode === 'edit' ? 'Edit Product' : 'Add New Product'}
        titleTypographyProps={{ fontWeight: 700, fontSize: 24 }}
        sx={{ pb: 0, textAlign: 'center' }}
      />
      <Divider />
      <CardContent>
        {error && (
          <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>
        )}
        {success && (
          <Typography color="success.main" sx={{ mb: 2 }}>{success}</Typography>
        )}
        <form onSubmit={handleSubmit} autoComplete="off">
          <Stack spacing={3}>
            {/* Image Upload UI */}
            <Box>
              <Typography variant="subtitle2" mb={1}>Product Image</Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Button
                  variant="outlined"
                  component="label"
                  sx={{ minWidth: 120 }}
                >
                  {imageFile ? 'Change Image' : 'Browse Image'}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => {
                      const file = e.target.files?.[0] || null;
                      setImageFile(file);
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => setImagePreview(reader.result as string);
                        reader.readAsDataURL(file);
                      } else {
                        setImagePreview(null);
                      }
                    }}
                  />
                </Button>
                {imageFile && (
                  <Button
                    variant="text"
                    color="error"
                    onClick={() => { setImageFile(null); setImagePreview(null); }}
                  >
                    Remove
                  </Button>
                )}
              </Box>
              {imagePreview && (
                <Box mt={2}>
                  <img src={imagePreview} alt="Preview" style={{ maxWidth: 180, maxHeight: 180, borderRadius: 8, border: '1px solid #eee' }} />
                </Box>
              )}
            </Box>
            {/* Vendor Dropdown and ID */}
            <Box display="flex" gap={2} alignItems="center">
              <TextField
                select
                label="Select Vendor"
                value={selectedVendor}
                onChange={e => setSelectedVendor(e.target.value)}
                SelectProps={{ native: true }}
                sx={{ minWidth: 180 }}
                helperText="Choose a registered vendor"
              >
                {vendorList.map(vendor => (
                  <option key={vendor.id} value={vendor.id}>{vendor.name} ({vendor.id})</option>
                ))}
              </TextField>
              <TextField
                label="Vendor ID"
                value={selectedVendor}
                InputProps={{ readOnly: true }}
                sx={{ minWidth: 140 }}
                helperText="Selected vendor ID"
              />
            </Box>
            <Box display="flex" gap={2}>
              <TextField
                label="Product Name"
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                required
                fullWidth
                InputProps={{ startAdornment: <InputAdornment position="start"><LocalOfferIcon color="action" /></InputAdornment> }}
                helperText="Enter the product's display name."
              />
            </Box>
            {/* Label Image Upload - moved below product name for visibility */}
            <Box mt={2}>
              <Typography variant="subtitle2" mb={1}>Upload Label Image</Typography>
              <Button
                variant="outlined"
                component="label"
                sx={{ minWidth: 120 }}
              >
                Browse Label Image
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={e => {
                    // You can add state for label image if needed
                    // For now, just log or handle as required
                    const file = e.target.files?.[0] || null;
                    if (file) {
                      // handle label image file
                      // e.g., setLabelImageFile(file)
                    }
                  }}
                />
              </Button>
            </Box>
            <Box display="flex" gap={2}>
              <TextField
                label="Category"
                value={category}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCategory(e.target.value)}
                required
                fullWidth
                InputProps={{ startAdornment: <InputAdornment position="start"><CategoryIcon color="action" /></InputAdornment> }}
                helperText="E.g. T-Shirts, Sarees, Accessories"
              />
            </Box>
            <Box display="flex" alignItems="center" gap={2}>
              <Tooltip title="Pick product color">
                <IconButton size="large" sx={{ p: 0 }}>
                  <ColorLensIcon style={{ color }} />
                </IconButton>
              </Tooltip>
              <input
                type="color"
                value={color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setColor(e.target.value)}
                style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer' }}
                aria-label="Pick product color"
              />
              <Typography variant="body2" color="text.secondary">Color</Typography>
            </Box>
            <Divider textAlign="left" sx={{ my: 1 }}>Pricing</Divider>
            <Box display="flex" gap={2}>
              <TextField
                label="Purchase Price"
                type="number"
                value={purchasePrice}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPurchasePrice(+e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                fullWidth
                helperText="Cost to acquire this product."
              />
              <TextField
                label="Selling Price"
                type="number"
                value={price}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrice(+e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                fullWidth
                helperText="Retail price for customers."
              />
              <TextField
                label="Original Price"
                type="number"
                value={originalPrice}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOriginalPrice(+e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                fullWidth
                helperText="MRP or original price."
              />
            </Box>
            <TextField
              label="Discount (%)"
              type="number"
              value={discount}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDiscount(+e.target.value)}
              InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
              fullWidth
              helperText="Discount to apply (if any)."
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDescription(e.target.value)}
              multiline
              minRows={2}
              fullWidth
              helperText="Short product description."
            />
            <Divider textAlign="left" sx={{ my: 1 }}>Product Type & Sizes</Divider>
            <FormControl component="fieldset">
              <FormLabel component="legend">Product Type</FormLabel>
              <RadioGroup row value={useSet ? 'set' : 'size'} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUseSet(e.target.value === 'set')}>
                <FormControlLabel value="set" control={<Radio />} label="Set" />
                <FormControlLabel value="size" control={<Radio />} label="By Size" />
              </RadioGroup>
            </FormControl>
            {useSet ? (
              <Box>
                <Typography variant="subtitle2" mb={1}>Select Sizes for Set:</Typography>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {sizeOptions.map(s => (
                    <Chip
                      key={s}
                      label={s}
                      color={sets.includes(s) ? 'primary' : 'default'}
                      onClick={() => setSets(sets.includes(s) ? sets.filter(x => x !== s) : [...sets, s])}
                      variant={sets.includes(s) ? 'filled' : 'outlined'}
                      clickable
                      sx={{ fontWeight: 600, fontSize: 15 }}
                    />
                  ))}
                </Box>
                <Typography variant="body2" mt={1}>Total Set Qty: {totalQuantity}</Typography>
              </Box>
            ) : (
              <Box sx={{ background: '#f8fafc', borderRadius: 2, p: 2, border: '1px solid #e0e0e0', maxHeight: 350, overflowY: 'auto' }}>
                <Typography variant="subtitle1" fontWeight={600} mb={1}>
                  Enter Quantity for Each Size
                </Typography>
                <Stack spacing={1.5}>
                  {sizeOptions.map(s => (
                    <Box key={s} display="flex" alignItems="center" gap={2}>
                      <Typography sx={{ minWidth: 48, fontWeight: 500 }}>{s}</Typography>
                      <TextField
                        type="number"
                        value={sizes[s] || ''}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSizeQtyChange(s, +e.target.value)}
                        size="small"
                        variant="outlined"
                        inputProps={{ min: 0, style: { width: 70 } }}
                      />
                    </Box>
                  ))}
                </Stack>
                <Typography variant="body2" mt={2} fontWeight={500} color="primary.dark">
                  Total Qty: {totalQuantity}
                </Typography>
              </Box>
            )}
            <Divider textAlign="left" sx={{ my: 1 }}>Barcode</Divider>
            {barcode && (
              <Box display="flex" alignItems="center" gap={2}>
                <Barcode value={barcode} width={2} height={60} />
                <TextField
                  label="Barcode"
                  value={barcode}
                  InputProps={{ readOnly: true, startAdornment: <InputAdornment position="start"><NumbersIcon color="action" /></InputAdornment> }}
                  sx={{ minWidth: 200 }}
                  helperText="Auto-generated. Used for labels."
                />
                <Tooltip title="This barcode is auto-generated and unique."><InfoOutlinedIcon color="info" /></Tooltip>
              </Box>
            )}
            <Button type="submit" variant="contained" color="primary" size="large" sx={{ mt: 2, borderRadius: 2, fontWeight: 600 }} disabled={loading}>
              {loading ? 'Saving...' : (mode === 'edit' ? 'Save Changes' : 'Save Product')}
            </Button>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddProductForm;
