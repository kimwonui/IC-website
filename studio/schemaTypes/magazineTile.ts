import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'magazineTile',
  title: 'Magazine Tile',
  type: 'document',
  fields: [
    defineField({
      name: 'mod',
      title: 'Size modifier',
      type: 'string',
      options: {list: [
        {title: 'Normal', value: ''},
        {title: 'Big', value: 'big'},
        {title: 'Tall', value: 'tall'},
        {title: 'Wide', value: 'wide'},
      ]},
      initialValue: '',
    }),
    defineField({name: 'label', title: 'Label (line1\\nline2, first line used as code)', type: 'text', rows: 2, validation: (r) => r.required()}),
    defineField({name: 'image', title: 'Photo', type: 'image', options: {hotspot: true}}),
    defineField({name: 'order', title: 'Order', type: 'number', validation: (r) => r.required()}),
  ],
  orderings: [
    {title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'label', media: 'image'},
  },
})
