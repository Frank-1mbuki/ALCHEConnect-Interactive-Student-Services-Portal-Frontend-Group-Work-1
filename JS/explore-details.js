document.querySelectorAll(".activity-card").forEach((card) => {
  const content = card.querySelector(".activity-card-content");
  const activityId = card.dataset.activityId;
  if (!content || !activityId) return;
  const detailsLink = document.createElement("a");
  detailsLink.className = "activity-details-link";
  detailsLink.href = `details.html?id=${encodeURIComponent(activityId)}`;
  detailsLink.textContent = "View activity details";
  content.append(detailsLink);
});
