
// Location images database - maps city names to image URLs
export const locationImages: Record<string, string> = {
  "Bahar ic-C": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
  "Fgura": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
  "Hamrun": "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=800",
  "Ibragg": "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
  "Madliena": "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
  "Pembroke": "https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=800",
  "Paola": "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
  "Birkirkara": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
  "Bugibba": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  "Dingli": "https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800",
  "Gharghur": "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800",
  "Lija": "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800",
  "Manikata": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
  "Mdina": "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800",
  "Mellieha": "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800",
  "Mgarr": "https://images.unsplash.com/photo-1600585152915-d208bec867a1?w=800",
  "Qawra": "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=800",
  "Rabat": "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800",
  "Salina": "https://images.unsplash.com/photo-1600047509358-9dc75507daeb?w=800",
  "San Pawl i": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
  "Wardija": "https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?w=800",
  "Xemxija": "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800",
  "Attard": "https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800",
  "Balzan": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
  "Bidnija": "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800",
  "St Julians": "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
  "Valletta": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
  "Msida": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
  "Swieqi": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
  "Gozo": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
  "Sliema": "https://i0.wp.com/mytravelation.com/wp-content/uploads/2023/12/Sliema-Promenade.jpg?w=724&ssl=1",
  "Gzira": "https://i0.wp.com/mytravelation.com/wp-content/uploads/2023/12/Sliema-Promenade.jpg?w=724&ssl=1"
};

// Helper function to get image for a location
export function getLocationImage(city: string): string | undefined {
  // Try exact match first
  if (locationImages[city]) {
    return locationImages[city];
  }

  // Try case-insensitive match
  const normalizedCity = city.trim();
  const match = Object.keys(locationImages).find(
    key => key.toLowerCase() === normalizedCity.toLowerCase()
  );

  return match ? locationImages[match] : undefined;
}
