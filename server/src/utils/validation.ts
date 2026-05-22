import Joi from 'joi';

export const schemas = {
  // User validation schemas
  register: Joi.object({
    first_name: Joi.string().min(2).max(50).required(),
    last_name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    phone: Joi.string().optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  updateProfile: Joi.object({
    first_name: Joi.string().min(2).max(50).optional(),
    last_name: Joi.string().min(2).max(50).optional(),
    phone: Joi.string().optional(),
  }),

  changePassword: Joi.object({
    current_password: Joi.string().required(),
    new_password: Joi.string().min(6).required(),
  }),

  // Product validation schemas
  createProduct: Joi.object({
    name: Joi.string().min(1).max(200).required(),
    description: Joi.string().optional(),
    short_description: Joi.string().max(500).optional(),
    sku: Joi.string().required(),
    price: Joi.number().positive().required(),
    compare_price: Joi.number().positive().optional(),
    cost_price: Joi.number().positive().optional(),
    track_inventory: Joi.boolean().default(true),
    quantity: Joi.number().integer().min(0).default(0),
    weight: Joi.number().positive().optional(),
    dimensions: Joi.string().optional(),
    images: Joi.array().items(Joi.string().uri()).optional(),
    status: Joi.string().valid('active', 'draft', 'archived').default('draft'),
    featured: Joi.boolean().default(false),
    category_id: Joi.number().integer().positive().optional(),
  }),

  updateProduct: Joi.object({
    name: Joi.string().min(1).max(200).optional(),
    description: Joi.string().optional(),
    short_description: Joi.string().max(500).optional(),
    price: Joi.number().positive().optional(),
    compare_price: Joi.number().positive().optional(),
    cost_price: Joi.number().positive().optional(),
    track_inventory: Joi.boolean().optional(),
    quantity: Joi.number().integer().min(0).optional(),
    weight: Joi.number().positive().optional(),
    dimensions: Joi.string().optional(),
    images: Joi.array().items(Joi.string().uri()).optional(),
    status: Joi.string().valid('active', 'draft', 'archived').optional(),
    featured: Joi.boolean().optional(),
    category_id: Joi.number().integer().positive().allow(null).optional(),
  }),

  // Category validation schemas
  createCategory: Joi.object({
    name: Joi.string().min(1).max(100).required(),
    slug: Joi.string().min(1).max(100).required(),
    description: Joi.string().optional(),
    image_url: Joi.string().uri().optional(),
    parent_id: Joi.number().integer().positive().allow(null).optional(),
    sort_order: Joi.number().integer().default(0),
    is_active: Joi.boolean().default(true),
  }),

  updateCategory: Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    slug: Joi.string().min(1).max(100).optional(),
    description: Joi.string().optional(),
    image_url: Joi.string().uri().optional(),
    parent_id: Joi.number().integer().positive().allow(null).optional(),
    sort_order: Joi.number().integer().optional(),
    is_active: Joi.boolean().optional(),
  }),

  // Order validation schemas
  createOrder: Joi.object({
    items: Joi.array().items(
      Joi.object({
        product_id: Joi.number().integer().positive().required(),
        variant_id: Joi.number().integer().positive().allow(null).optional(),
        quantity: Joi.number().integer().positive().required(),
      })
    ).min(1).required(),
    billing_address: Joi.object({
      first_name: Joi.string().required(),
      last_name: Joi.string().required(),
      company: Joi.string().optional(),
      address1: Joi.string().required(),
      address2: Joi.string().optional(),
      city: Joi.string().required(),
      province: Joi.string().required(),
      country: Joi.string().required(),
      postal_code: Joi.string().required(),
      phone: Joi.string().optional(),
    }).required(),
    shipping_address: Joi.object({
      first_name: Joi.string().required(),
      last_name: Joi.string().required(),
      company: Joi.string().optional(),
      address1: Joi.string().required(),
      address2: Joi.string().optional(),
      city: Joi.string().required(),
      province: Joi.string().required(),
      country: Joi.string().required(),
      postal_code: Joi.string().required(),
      phone: Joi.string().optional(),
    }).required(),
    payment_method: Joi.string().required(),
    coupon_code: Joi.string().optional(),
    notes: Joi.string().optional(),
  }),

  // Cart validation schemas
  addToCart: Joi.object({
    product_id: Joi.number().integer().positive().required(),
    variant_id: Joi.number().integer().positive().allow(null).optional(),
    quantity: Joi.number().integer().positive().required(),
  }),

  updateCartItem: Joi.object({
    quantity: Joi.number().integer().positive().required(),
  }),

  // Review validation schemas
  createReview: Joi.object({
    product_id: Joi.number().integer().positive().required(),
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().max(200).optional(),
    content: Joi.string().optional(),
  }),

  // Address validation schemas
  createAddress: Joi.object({
    type: Joi.string().valid('billing', 'shipping').required(),
    first_name: Joi.string().required(),
    last_name: Joi.string().required(),
    company: Joi.string().optional(),
    address1: Joi.string().required(),
    address2: Joi.string().optional(),
    city: Joi.string().required(),
    province: Joi.string().required(),
    country: Joi.string().required(),
    postal_code: Joi.string().required(),
    phone: Joi.string().optional(),
    is_default: Joi.boolean().default(false),
  }),

  // Coupon validation schemas
  createCoupon: Joi.object({
    code: Joi.string().min(1).max(50).required(),
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().optional(),
    type: Joi.string().valid('percentage', 'fixed_amount').required(),
    value: Joi.number().positive().required(),
    minimum_amount: Joi.number().min(0).default(0),
    usage_limit: Joi.number().integer().positive().optional(),
    starts_at: Joi.date().optional(),
    expires_at: Joi.date().greater(Joi.ref('starts_at')).optional(),
    is_active: Joi.boolean().default(true),
  }),
};

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: any, res: any, next: any) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
      });
    }
    next();
  };
};
