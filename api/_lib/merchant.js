function escapeXml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function element(name, value, indent = 6) {
  if (value == null || value === '') return '';
  return `${' '.repeat(indent)}<${name}>${escapeXml(value)}</${name}>\n`;
}

function renderItem(product) {
  let xml = '    <item>\n';
  xml += element('g:id', product.id);
  xml += element('g:title', product.title);
  xml += element('g:description', product.description);
  xml += element('g:link', product.link);
  xml += element('g:image_link', product.imageLink);
  for (const image of product.additionalImages || []) {
    xml += element('g:additional_image_link', image);
  }
  xml += element('g:availability', product.availability);
  xml += element('g:price', product.price);
  xml += element('g:brand', product.brand);
  xml += element('g:condition', product.condition);
  xml += element('g:mpn', product.mpn);
  xml += element('g:google_product_category', product.googleProductCategory);
  xml += element('g:product_type', product.productType);
  xml += element('g:item_group_id', product.itemGroupId);
  xml += element('g:size', product.size);
  xml += element('g:color', product.color);
  xml += '    </item>\n';
  return xml;
}

function merchantFeed(xml, products) {
  const site = 'https://signsandarts.in';
  const items = [];
  for (const p of products) {
    if (p.status !== 'published' || !p.slug || !p.name || !p.description || !(p.price > 0)) continue;
    const images = (p.images || []).filter(url => /^(https?:\/\/|\/(?!\/))/.test(url))
      .map(url => url.startsWith('/') ? site + url : url);
    if (!images.length) continue;
    items.push(renderItem({
      id: 'sa-admin-' + p.id, title: p.name, description: p.description,
      link: site + '/product/?slug=' + encodeURIComponent(p.slug),
      imageLink: images[0], additionalImages: images.slice(1, 11),
      price: Number(p.price).toFixed(2) + ' INR', availability: 'in_stock',
      brand: p.brand, condition: 'new', productType: p.category
    }));
  }
  return xml.replace('  </channel>', () => items.join('') + '  </channel>');
}

module.exports = { renderItem, merchantFeed };
