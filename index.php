<?php
    require_once __DIR__."/view/parts_of_page/head.php";
    require_once __DIR__."/view/parts_of_page/navigation.php";
?>

<?php
    $urlParameter=$_GET['page']??null;

    if($urlParameter=="home" || $urlParameter==null)
        require_once "view/pages/home.php";
    if($urlParameter=="prices")
        require_once "view/pages/prices.php";
    if($urlParameter=="faq")
        require_once "view/pages/faq.php";
    if($urlParameter=="about")
        require_once "view/pages/about.php";
    if($urlParameter=="contact")
        require_once "view/pages/contact.php";
?>

<?php
    require_once __DIR__."/view/parts_of_page/footer.php";
?>