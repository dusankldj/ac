<?php
require __DIR__ . '/../../vendor/autoload.php';

use Mpdf\Mpdf;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;


$invoiceNumber=$_POST['invNum']??null;


// mPDF konfiguracija za Montserrat
$defaultConfig = (new ConfigVariables())->getDefaults();
$fontDirs = $defaultConfig['fontDir'];

$defaultFontConfig = (new FontVariables())->getDefaults();
$fontData = $defaultFontConfig['fontdata'];

$mpdf = new Mpdf([
    'format' => 'A4',
    'fontDir' => array_merge($fontDirs, [
        '../assets/font', 
    ]),
    'fontdata' => array_merge($fontData, [
        'montserrat' => [
            'R' => 'Montserrat-SemiBold.ttf',
        ]
    ]),
    'default_font' => 'montserrat'
]);

// Učitaj Bootstrap CSS (opciono)
$pdfCss = file_get_contents('../assets/myCss/pdf.css');
$mpdf->WriteHTML($pdfCss, \Mpdf\HTMLParserMode::HEADER_CSS);

// HTML koji dolazi sa frontenda
$html = isset($_POST['html']) ? urldecode($_POST['html']) : '<p>Nema sadržaja</p>';

// Upis HTML-a u PDF
$mpdf->WriteHTML($html, \Mpdf\HTMLParserMode::HTML_BODY);

// Download PDF-a
$mpdf->Output($invoiceNumber, 'D'); // 'D' znači odmah download