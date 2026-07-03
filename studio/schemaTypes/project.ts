import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'cat', title: 'Category label', type: 'string'}),
    defineField({name: 'meta', title: 'Meta line', type: 'string'}),
    defineField({name: 'tag', title: 'Tag (top-right badge, hidden if Live is on)', type: 'string'}),
    defineField({name: 'live', title: 'Live (shows LIVE badge instead of tag)', type: 'boolean', initialValue: false}),
    defineField({name: 'placeholder', title: 'Placeholder text (shown when no image)', type: 'text', rows: 2}),
    defineField({
      name: 'mediaType',
      title: 'Media type',
      type: 'string',
      options: {list: [
        {title: 'None (placeholder)', value: 'none'},
        {title: 'App icon', value: 'appIcon'},
        {title: 'Cover image', value: 'coverImage'},
      ]},
      initialValue: 'none',
    }),
    defineField({
      name: 'appIcon',
      title: 'App icon image',
      type: 'image',
      hidden: ({parent}) => parent?.mediaType !== 'appIcon',
    }),
    defineField({
      name: 'appCaption',
      title: 'App icon caption (e.g. "KEYGLO · 키글로")',
      type: 'string',
      hidden: ({parent}) => parent?.mediaType !== 'appIcon',
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'image',
      options: {hotspot: true},
      hidden: ({parent}) => parent?.mediaType !== 'coverImage',
    }),
    defineField({name: 'order', title: 'Order', type: 'number', validation: (r) => r.required()}),
  ],
  orderings: [
    {title: 'Display order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', subtitle: 'cat', media: 'coverImage'},
  },
})
