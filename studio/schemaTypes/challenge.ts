import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'challenge',
  title: 'Challenge',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'cat', title: 'Category label', type: 'string'}),
    defineField({name: 'meta', title: 'Meta line', type: 'string'}),
    defineField({name: 'tag', title: 'Tag (top-right badge)', type: 'string'}),
    defineField({name: 'placeholder', title: 'Placeholder text (shown when no image)', type: 'text', rows: 2}),
    defineField({name: 'image', title: 'Photo', type: 'image', options: {hotspot: true}}),
    defineField({name: 'order', title: 'Order', type: 'number', validation: (r) => r.required()}),
  ],
  orderings: [
    {title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', subtitle: 'cat', media: 'image'},
  },
})
