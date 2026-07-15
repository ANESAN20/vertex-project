import { getFullImageUrl } from "../services/apiClient";

export const preloadPeopleImages = (people, limit = 8) => {
  const imagesToPreload = people
    .filter((person) => person.image)
    .slice(0, limit);

  imagesToPreload.forEach((person) => {
    const imageUrl = getFullImageUrl(person.image);

    if (!imageUrl) return;

    const image = new Image();
    image.src = imageUrl;
  });
};