import { hydrateRoot } from 'react-dom/client'
import { createElement as h } from 'react'
import { views } from './views.mjs'
const container = document.getElementById('sample')
if (Object.hasOwn(views, container.dataset.view)) {
  hydrateRoot(container, h(views[container.dataset.view]))
}
