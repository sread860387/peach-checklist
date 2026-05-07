/**
 * PDF Export Service
 * Generate comprehensive PEACH sustainability report
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Question, Answer, OverallScore, DepartmentProgress } from '../../types/checklist.types';
import type { ProductionInfo } from '../../types/productionInfo.types';

interface ExportData {
  productionInfo: ProductionInfo | null;
  questions: Question[];
  answers: Record<string | number, Answer>;
  score: OverallScore;
  departmentProgress: DepartmentProgress[];
}

export function exportChecklistToPDF(data: ExportData) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;

  // ===== Cover Page =====
  // Header
  doc.setFillColor(3, 67, 52); // S.E.A. dark green (#034334)
  doc.rect(0, 0, pageWidth, 50, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('PEACH', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('Production Environmental Action CHecklist', pageWidth / 2, 30, { align: 'center' });
  doc.text(new Date().toLocaleDateString(), pageWidth / 2, 40, { align: 'center' });

  yPosition = 65;
  doc.setTextColor(0, 0, 0);

  // Production Info
  if (data.productionInfo) {
    doc.setFillColor(240, 240, 240);
    doc.roundedRect(20, yPosition, pageWidth - 40, 50, 5, 5, 'F');

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Production Information', pageWidth / 2, yPosition + 10, { align: 'center' });

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    yPosition += 20;

    doc.setFont('helvetica', 'bold');
    doc.text('Production:', 30, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(data.productionInfo.productionName, 80, yPosition);
    yPosition += 7;

    doc.setFont('helvetica', 'bold');
    doc.text('Type:', 30, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(`${data.productionInfo.productionType}${data.productionInfo.season ? ` - Season ${data.productionInfo.season}` : ''}`, 80, yPosition);
    yPosition += 7;

    if (data.productionInfo.sustainabilityLead) {
      doc.setFont('helvetica', 'bold');
      doc.text('Sustainability Lead:', 30, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(data.productionInfo.sustainabilityLead, 80, yPosition);
    }
  }

  // Overall Score
  yPosition = 135;
  doc.setFillColor(0, 255, 85); // S.E.A. bright green (#00FF55)
  doc.roundedRect(20, yPosition, pageWidth - 40, 45, 5, 5, 'F');

  doc.setTextColor(3, 67, 52); // S.E.A. dark green text
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('OVERALL SCORE', pageWidth / 2, yPosition + 12, { align: 'center' });

  doc.setFontSize(32);
  doc.setFont('helvetica', 'bold');
  doc.text(`${data.score.percentage.toFixed(1)}%`, pageWidth / 2, yPosition + 28, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`${data.score.totalPointsEarned.toFixed(0)} of ${data.score.adjustedAvailablePoints.toFixed(0)} points earned`, pageWidth / 2, yPosition + 38, { align: 'center' });

  // Innovation Points
  if (data.score.innovationPoints > 0) {
    yPosition += 55;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text(`Innovation Points: +${data.score.innovationPoints.toFixed(0)}`, pageWidth / 2, yPosition, { align: 'center' });
  }

  // ===== Page 2: Department Summary =====
  doc.addPage();
  yPosition = 20;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('Department Summary', 20, yPosition);
  yPosition += 15;

  // Department Progress Table
  const deptTableData: any[] = [['Department', 'Questions', 'Answered', 'Points Earned', 'Completion %']];

  data.departmentProgress.forEach(dept => {
    const completionPct = dept.totalQuestions > 0
      ? ((dept.answeredQuestions / dept.totalQuestions) * 100).toFixed(1)
      : '0.0';

    deptTableData.push([
      dept.department,
      dept.totalQuestions.toString(),
      dept.answeredQuestions.toString(),
      `${dept.pointsEarned.toFixed(0)} / ${dept.adjustedPointsAvailable.toFixed(0)}`,
      `${completionPct}%`
    ]);
  });

  autoTable(doc, {
    startY: yPosition,
    head: [deptTableData[0]],
    body: deptTableData.slice(1),
    theme: 'grid',
    headStyles: {
      fillColor: [3, 67, 52], // S.E.A. dark green
      fontSize: 10,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9
    },
    margin: { left: 20, right: 20 }
  });

  // ===== Pages 3+: Detailed Questions by Department =====
  const departmentGroups = data.questions.reduce((groups, q) => {
    if (!groups[q.department]) {
      groups[q.department] = [];
    }
    groups[q.department].push(q);
    return groups;
  }, {} as Record<string, Question[]>);

  Object.entries(departmentGroups).forEach(([dept, questions]) => {
    doc.addPage();
    yPosition = 20;

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(dept, 20, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`${questions.length} questions`, 20, yPosition);
    yPosition += 10;

    // Questions for this department
    questions.forEach(q => {
      const answer = data.answers[q.id];

      // Check if we need a new page
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      // Question code and points
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(3, 67, 52); // S.E.A. dark green
      doc.text(`${q.code} (${q.basePoints} pts)`, 20, yPosition);
      yPosition += 5;

      // Question text
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
      const questionLines = doc.splitTextToSize(q.questionText, pageWidth - 40);
      doc.text(questionLines, 20, yPosition);
      yPosition += (questionLines.length * 5);

      // Two-Phase Answers
      if (answer && (answer.prepAnswer || answer.wrapAnswer)) {
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');

        // Prep Answer
        if (answer.prepAnswer) {
          const prepColor = answer.prepAnswer === 'yes' ? [37, 99, 235] : answer.prepAnswer === 'no' ? [239, 68, 68] : [107, 114, 128];
          doc.setTextColor(prepColor[0], prepColor[1], prepColor[2]);
          doc.text(`PREP: ${answer.prepAnswer.toUpperCase()}`, 22, yPosition);
        }

        // Wrap Answer
        if (answer.wrapAnswer) {
          const wrapColor = answer.wrapAnswer === 'yes' ? [34, 197, 94] : answer.wrapAnswer === 'no' ? [239, 68, 68] : answer.wrapAnswer === 'not-yet' ? [234, 179, 8] : [107, 114, 128];
          doc.setTextColor(wrapColor[0], wrapColor[1], wrapColor[2]);
          doc.text(`WRAP: ${answer.wrapAnswer.toUpperCase()}`, answer.prepAnswer ? 70 : 22, yPosition);
        }

        yPosition += 5;

        // Documentation
        if (answer.documentation) {
          doc.setTextColor(0, 0, 0);
          doc.setFont('helvetica', 'italic');
          doc.text('Documentation:', 22, yPosition);
          yPosition += 4;
          const docLines = doc.splitTextToSize(answer.documentation, pageWidth - 50);
          doc.setFont('helvetica', 'normal');
          doc.text(docLines, 24, yPosition);
          yPosition += (docLines.length * 4);
        }

        // Attachments
        if (answer.attachments && answer.attachments.length > 0) {
          // Check if we need a new page for images
          if (yPosition > 230) {
            doc.addPage();
            yPosition = 20;
          }

          doc.setTextColor(0, 0, 0);
          doc.setFont('helvetica', 'italic');
          doc.text('Attachments:', 22, yPosition);
          yPosition += 6;

          answer.attachments.forEach((attachment) => {
            if (attachment.fileType.startsWith('image/')) {
              try {
                // Check if we need a new page
                if (yPosition > 200) {
                  doc.addPage();
                  yPosition = 20;
                }

                // Add image with max width of 160mm and auto height
                const imgWidth = 80; // mm
                const imgHeight = 60; // mm (will maintain aspect ratio)

                doc.addImage(
                  attachment.base64Data,
                  attachment.fileType.includes('png') ? 'PNG' : 'JPEG',
                  24,
                  yPosition,
                  imgWidth,
                  imgHeight,
                  undefined,
                  'FAST'
                );

                // Add filename below image
                yPosition += imgHeight + 2;
                doc.setFontSize(7);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(100, 100, 100);
                doc.text(attachment.fileName, 24, yPosition);
                yPosition += 6;
              } catch (error) {
                console.error('Error adding image to PDF:', error);
                // If image fails, just note the filename
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                doc.text(`[Image: ${attachment.fileName}]`, 24, yPosition);
                yPosition += 5;
              }
            } else if (attachment.fileType === 'application/pdf') {
              // For PDF attachments, just note the filename
              doc.setFontSize(8);
              doc.setFont('helvetica', 'normal');
              doc.setTextColor(220, 38, 38); // Red color for PDF
              doc.text(`📄 PDF Attached: ${attachment.fileName}`, 24, yPosition);
              doc.setFontSize(7);
              doc.setTextColor(100, 100, 100);
              doc.text(`(${(attachment.fileSize / 1024).toFixed(0)} KB)`, 24, yPosition + 3);
              yPosition += 8;
            }
          });
        }

        yPosition += 2;
      } else {
        doc.setFontSize(8);
        doc.setTextColor(156, 163, 175);
        doc.text('Not answered', 22, yPosition);
        yPosition += 5;
      }

      yPosition += 5; // Space between questions
    });
  });

  // ===== Footer on all pages =====
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
    doc.setFontSize(7);
    doc.text(
      'PEACH v2.0 | Sustainable Entertainment Alliance',
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 6,
      { align: 'center' }
    );
  }

  // Save PDF
  const filename = data.productionInfo
    ? `PEACH-${data.productionInfo.productionName.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`
    : `PEACH-Export-${new Date().toISOString().split('T')[0]}.pdf`;

  doc.save(filename);
}
