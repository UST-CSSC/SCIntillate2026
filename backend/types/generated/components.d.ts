import type { Schema, Struct } from '@strapi/strapi';

export interface LoginSlide extends Struct.ComponentSchema {
  collectionName: 'components_login_slides';
  info: {
    description: 'One login slideshow photo.';
    displayName: 'Slide';
  };
  attributes: {
    altText: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'login.slide': LoginSlide;
    }
  }
}
