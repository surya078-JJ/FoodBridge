import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Send, X } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { FoodSafetyBanner } from '../../components/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { FOOD_CATEGORIES, QUANTITY_UNITS } from '../../services/mockData';
import { getFoodImageByCategory } from '../../assets/foodImages';
import { toDateTimeLocalValue } from '../../utils/formatters';

export default function AddDonation() {
  const { user, createDonation } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => ({
    foodName: '',
    category: FOOD_CATEGORIES[0],
    description: '',
    quantity: '',
    unit: QUANTITY_UNITS[0],
    image: '',
    preparedAt: toDateTimeLocalValue(new Date().toISOString()),
    pickupAddress: user?.address || '',
    collectionDeadline: toDateTimeLocalValue(
      new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString()
    ),
    contactNumber: user?.phone || '',
  }));

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please upload a valid image file (PNG, JPG, WEBP).',
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      handleChange('image', reader.result);
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.foodName.trim() || form.foodName.trim().length < 3) {
      next.foodName = 'Food name must be at least 3 characters.';
    }
    if (!form.category) {
      next.category = 'Please choose a food category.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      next.description =
        'Provide a brief food description (minimum 10 characters).';
    }
    if (!form.quantity || Number(form.quantity) <= 0) {
      next.quantity = 'Enter a valid quantity greater than 0.';
    }
    if (!form.preparedAt) {
      next.preparedAt = 'Preparation or packing time is required.';
    }
    if (!form.pickupAddress.trim()) {
      next.pickupAddress = 'Pickup address is required.';
    }
    if (!form.collectionDeadline) {
      next.collectionDeadline = 'Collection deadline is required.';
    } else {
      const deadlineMs = new Date(form.collectionDeadline).getTime();
      const prepMs = new Date(form.preparedAt).getTime();
      if (deadlineMs <= Date.now()) {
        next.collectionDeadline =
          'Collection deadline must be in the future.';
      } else if (form.preparedAt && deadlineMs <= prepMs) {
        next.collectionDeadline =
          'Collection deadline must be after preparation time.';
      }
    }
    if (!form.contactNumber.trim()) {
      next.contactNumber = 'Contact number is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await createDonation(form);
      navigate('/donor/my-donations');
    } finally {
      setSubmitting(false);
    }
  };

  const previewImage = form.image || getFoodImageByCategory(form.category);

  return (
    <DashboardLayout title="Add Donation">
      <div className="page-header">
        <div>
          <h1 className="page-title">Publish Surplus Food Donation</h1>
          <p className="page-subtitle">
            Share accurate food details so nearby NGOs can request pickup
            promptly.
          </p>
        </div>
      </div>

      <FoodSafetyBanner />

      <div className="card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="don-name">
                Food Name <span className="required-star">*</span>
              </label>
              <input
                id="don-name"
                type="text"
                className={`form-control ${errors.foodName ? 'is-invalid' : ''}`}
                placeholder="e.g., Vegetable Pulao & Dal Meal Boxes"
                value={form.foodName}
                onChange={(e) => handleChange('foodName', e.target.value)}
              />
              {errors.foodName && (
                <span className="form-error">{errors.foodName}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="don-category">
                Food Category <span className="required-star">*</span>
              </label>
              <select
                id="don-category"
                className="form-control"
                value={form.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="don-desc">
              Food Description <span className="required-star">*</span>
            </label>
            <textarea
              id="don-desc"
              className={`form-control ${
                errors.description ? 'is-invalid' : ''
              }`}
              placeholder="Mention ingredients, dietary type (Veg/Non-Veg), packaging condition, and storage notes."
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
            />
            {errors.description && (
              <span className="form-error">{errors.description}</span>
            )}
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="don-qty">
                Quantity <span className="required-star">*</span>
              </label>
              <input
                id="don-qty"
                type="number"
                min="1"
                className={`form-control ${errors.quantity ? 'is-invalid' : ''}`}
                placeholder="e.g., 50"
                value={form.quantity}
                onChange={(e) => handleChange('quantity', e.target.value)}
              />
              {errors.quantity && (
                <span className="form-error">{errors.quantity}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="don-unit">
                Unit <span className="required-star">*</span>
              </label>
              <select
                id="don-unit"
                className="form-control"
                value={form.unit}
                onChange={(e) => handleChange('unit', e.target.value)}
              >
                {QUANTITY_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="don-prep">
                Preparation / Packing Time <span className="required-star">*</span>
              </label>
              <input
                id="don-prep"
                type="datetime-local"
                className={`form-control ${
                  errors.preparedAt ? 'is-invalid' : ''
                }`}
                value={form.preparedAt}
                onChange={(e) => handleChange('preparedAt', e.target.value)}
              />
              {errors.preparedAt && (
                <span className="form-error">{errors.preparedAt}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="don-deadline">
                Collection Deadline <span className="required-star">*</span>
              </label>
              <input
                id="don-deadline"
                type="datetime-local"
                className={`form-control ${
                  errors.collectionDeadline ? 'is-invalid' : ''
                }`}
                value={form.collectionDeadline}
                onChange={(e) =>
                  handleChange('collectionDeadline', e.target.value)
                }
              />
              {errors.collectionDeadline && (
                <span className="form-error">{errors.collectionDeadline}</span>
              )}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="don-address">
                Pickup Address <span className="required-star">*</span>
              </label>
              <input
                id="don-address"
                type="text"
                className={`form-control ${
                  errors.pickupAddress ? 'is-invalid' : ''
                }`}
                placeholder="Complete street address and landmark"
                value={form.pickupAddress}
                onChange={(e) => handleChange('pickupAddress', e.target.value)}
              />
              {errors.pickupAddress && (
                <span className="form-error">{errors.pickupAddress}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="don-phone">
                Contact Number <span className="required-star">*</span>
              </label>
              <input
                id="don-phone"
                type="tel"
                className={`form-control ${
                  errors.contactNumber ? 'is-invalid' : ''
                }`}
                placeholder="+91 98765 43210"
                value={form.contactNumber}
                onChange={(e) => handleChange('contactNumber', e.target.value)}
              />
              {errors.contactNumber && (
                <span className="form-error">{errors.contactNumber}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="don-image">
              Food Image Upload &amp; Preview
            </label>
            <div className="image-upload-box">
              <ImagePlus
                size={28}
                color="#166534"
                style={{ margin: '0 auto 8px' }}
              />
              <p style={{ fontSize: '0.9rem', marginBottom: 8 }}>
                Upload a clear photo of the packed food (optional — defaults to
                category illustration)
              </p>
              <input
                id="don-image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
              {errors.image && (
                <div className="form-error" style={{ marginTop: 6 }}>
                  {errors.image}
                </div>
              )}

              <div className="image-preview-wrap">
                <img src={previewImage} alt="Food preview" />
                {form.image && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ position: 'absolute', top: 10, right: 10 }}
                    onClick={() => handleChange('image', '')}
                  >
                    <X size={14} /> Remove Photo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
            >
              <Send size={17} />
              {submitting ? 'Publishing...' : 'Submit Donation'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => navigate('/donor/my-donations')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
