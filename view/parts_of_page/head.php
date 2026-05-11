<?php session_start(); 
      include "config/connection.php";
      include "models/functions.php";
      
      $lang = $_COOKIE['lang'] ?? 'srb';
      $page=$_GET['page']??"";
      $companyData=getCompanyData();

      if($lang=='eng' && ($page=="home" || $page=="")) {
            $metaDescription = "Professional air conditioner service and repair in Belgrade.";
            $metaKeywords = "Air conditioner service, ac repair, belgrade, Belgrade, service";
      }else if($lang=='srb' && ($page=="home" || $page=="")){
            $metaDescription = "Profesionalan servis i popravka klima uređaja u Beogradu.";
            $metaKeywords = "Servis klima, popravka klima, beograd, Beograd, servis";
      }else if($lang=='eng' && $page=="prices") {
            $metaDescription = "Page about prices of our services.";
            $metaKeywords = "Air conditioner service, ac repair, belgrade, Belgrade, prices, services, service category";
      }else if($lang=='srb' && $page=="prices"){
            $metaDescription = "Cenovnik naših usluga.";
            $metaKeywords = "Servis klima, popravka klima, beograd, Beograd, usluge, kategorije usluga, servis, montaža, freon, klima";
      }else if($lang=='eng' && $page=="faq") {
            $metaDescription = "Page about frequently asked questions.";
            $metaKeywords = "Air conditioner service, ac repair, belgrade, Belgrade, question, faq, frequently asked questions, ask question";
      }else if($lang=='srb' && $page=="faq"){
            $metaDescription = "Stranica o najčešćim pitanjima.";
            $metaKeywords = "Servis klima, popravka klima, beograd, Beograd, najčešća pitanja, pitanja, postavite pitanje";
      }else if($lang=='eng' && $page=="about") {
            $metaDescription = "Page about our company.";
            $metaKeywords = "Air conditioner service, ac repair, belgrade, Belgrade, experience, fast, reliable, high-quality service, cooling systems";
      }else if($lang=='srb' && $page=="about"){
            $metaDescription = "Stranica o našoj firmi.";
            $metaKeywords = "Servis klima, popravka klima, beograd, Beograd, veliko iskustvo, iskustvo, pouzdano, brzo, kvalitet, efikasnost";
      }else if($lang=='eng' && $page=="contact") {
            $metaDescription = "Contact informations.";
            $metaKeywords = "Air conditioner service, ac repair, belgrade, Belgrade, questions, contact us, contact, advice, email, contact form, WhatsApp, Viber, Phone";
      }else if($lang=='srb' && $page=="contact"){
            $metaDescription = "Kontakt stranica.";
            $metaKeywords = "Servis klima, popravka klima, beograd, Beograd, pitanja, pitanje, nedoumice, kontakt, poziv, pozvati, broj telefona, telefon, kontakt forma, savet, email, WhatsApp, Viber";
      }
 

      if($page=="home" || $page=="") {
            $jsonLd = [
                  "@context" => "https://schema.org",
                  "@type" => "LocalBusiness",
                  "name" => $companyData->company_name,
                  "logo"=>"https://127.0.0.1/vezbanje/project/images/logo.png",
                  "url" => "https://127.0.0.1/vezbanje/project/",
                  "telephone" => $companyData->telephone,
                  "email"=>$companyData->email,
                  "address" => [
                        "@type" => "PostalAddress",
                        "addressCountry" => "RS"
                  ],
                  "sameAs"=> [
                        "https://www.facebook.com/YourPage",
                        "https://www.instagram.com/YourProfile",
                  ]
            ];
      }
      ?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="<?= htmlspecialchars($metaDescription ?? '') ?>">
    <meta name="keywords" content="<?= htmlspecialchars($metaKeywords ?? '') ?>">
    <title><?= $companyData->company_name ?></title>
    <?php if(isset($jsonLd)): ?>
      <script type="application/ld+json">
         <?= json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) ?>
      </script>
    <?php endif; ?>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"
            integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"
            crossorigin="anonymous"/>
     <!-- Flatpickr CSS -->
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
     <!--My css-->
     <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>