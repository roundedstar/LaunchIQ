export async function requestMatch(draft) {
  const form = new FormData();
  for (const field of ['name', 'description', 'category', 'price']) form.append(field, draft[field]);
  if (draft.image) {
    form.append('image', draft.image);
  } else if (draft.example) {
    const response = await fetch(draft.preview);
    if (!response.ok) throw new Error('Could not load the example image.');
    const filename = draft.preview.split('/').at(-1);
    const type = filename.endsWith('.jpg') ? 'image/jpeg' : 'image/png';
    const image = new Blob([await response.arrayBuffer()], { type });
    form.append('image', image, filename);
  } else {
    throw new Error('Choose a product image.');
  }
  const response = await fetch('/api/match', { method: 'POST', body: form });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error);
  return payload;
}
