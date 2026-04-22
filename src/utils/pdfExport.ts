import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Itinerary } from '../services/gemini';

export async function exportToPDF(itinerary: Itinerary) {
  const doc = new jsPDF() as any;
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFontSize(24);
  doc.setTextColor(40);
  doc.text('Travel Itinerary', pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.text(`Destination: ${itinerary.destination}`, pageWidth / 2, 30, { align: 'center' });
  doc.text(`Duration: ${itinerary.duration}`, pageWidth / 2, 40, { align: 'center' });
  
  doc.setFontSize(14);
  doc.text(`Estimated Budget: ${itinerary.totalEstimatedBudget}`, 20, 55);
  
  let currentY = 70;

  // Day Wise Plan
  itinerary.days.forEach((day) => {
    if (currentY > 250) {
      doc.addPage();
      currentY = 20;
    }
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`Day ${day.day}: ${day.title}`, 20, currentY);
    currentY += 10;
    
    const tableData = day.activities.map(act => [act.time, act.place, act.description]);
    doc.autoTable({
      startY: currentY,
      head: [['Time', 'Place', 'Description']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
      margin: { left: 20, right: 20 },
    });
    
    currentY = doc.lastAutoTable.finalY + 15;
  });

  // Hotels
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text('Suggested Hotels', 20, currentY);
  currentY += 10;
  
  const hotelData = itinerary.hotels.map(h => [h.name, h.priceRange, h.rating, h.description]);
  doc.autoTable({
    startY: currentY,
    head: [['Name', 'Price', 'Rating', 'Description']],
    body: hotelData,
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129] },
    margin: { left: 20, right: 20 },
  });
  currentY = doc.lastAutoTable.finalY + 15;

  // Food
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text('Local Food Recommendations', 20, currentY);
  currentY += 10;
  
  const foodData = itinerary.foodRecommendations.map(f => [f.dish, f.bestPlace || 'Anywhere', f.description]);
  doc.autoTable({
    startY: currentY,
    head: [['Dish', 'Best Place', 'Description']],
    body: foodData,
    theme: 'grid',
    headStyles: { fillColor: [245, 158, 11] },
    margin: { left: 20, right: 20 },
  });
  currentY = doc.lastAutoTable.finalY + 15;

  // Transport Tips
  if (currentY > 250) {
    doc.addPage();
    currentY = 20;
  }
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text('Local Transport Tips', 20, currentY);
  currentY += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  itinerary.transportTips.forEach(tip => {
    const lines = doc.splitTextToSize(`• ${tip}`, pageWidth - 40);
    doc.text(lines, 20, currentY);
    currentY += (lines.length * 7);
  });

  doc.save(`Voyager_Itinerary_${itinerary.destination.replace(/\s+/g, '_')}.pdf`);
}
