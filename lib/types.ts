// Landing page hero types
export interface HouseProperty {
  _id: string;
  name: string;
  description: string;
  location: {
    address: string;
    region: string;
    coordinates?: {
      _type: 'geopoint';
      lat: number;
      lng: number;
    };
  };
  heroImage: {
    asset: {
      _ref: string;
      url?: string;
    };
    alt: string;
    caption?: string;
  };
  amenities: Amenity[];
  galleryImages: GalleryImage[];
  pricingInfo: {
    minPrice: number;
    currency: string;
    pricePerNight: number;
  };
  ctaButtonText?: string;
  bookingUrl?: string;
  _updatedAt?: string;
}

export interface Amenity {
  _key: string;
  name: string;
  description: string;
  icon?: {
    asset?: {
      _ref: string;
      url?: string;
    };
    alt?: string;
  };
}

export interface GalleryImage {
  _key: string;
  asset: {
    _ref: string;
    url?: string;
  };
  alt: string;
  caption?: string;
}

export interface Image {
  _key?: string;
  asset: {
    _ref: string;
    url?: string;
  };
  alt: string;
  caption?: string;
}
