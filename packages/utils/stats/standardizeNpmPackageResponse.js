export default response => {
  // null when the request failed, which includes a package that does not exist
  if (!response) return [];
  return 'package' in response ? [response] : Object.values(response);
};
