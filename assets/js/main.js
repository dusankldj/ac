$(document).ready(function(){
    let lang=localStorage.getItem("lang") || "srb";
    loadLanguage(lang);
    document.cookie = "lang=" + lang + "; path=http://127.0.0.1/vezbanje/project/; max-age=31536000";

    if(window.location.hash == "#askQuestionForm") 
        setTimeout(() => {
            document.querySelector("#askQuestionForm").scrollIntoView({ 
                behavior: "smooth"
            });
        }, 300); 

    setTimeout(function() {
        let $map = $("#mapframe");
        $map.attr("src", $map.data("src"));
    }, 2000);
    
});

$(document).on("click", ".language-option", function(){
    let lang=$(this).data('val');
    localStorage.setItem("lang", lang);
    loadLanguage(lang);
    document.cookie = "lang=" + lang + "; path=http://127.0.0.1/vezbanje/project/; max-age=31536000";
    window.location.reload();
});

async function loadLanguage(lang){
    let response=await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();

    for(let key in data){
        let element=$(`#${key}`);
        if(element==undefined || element==null || Object.keys(element).length == 0)
            element=$(`.${key}`);
        element.empty();

        let params = new URLSearchParams(window.location.search);
        let page=params.get("page");

        let HTML="";
        if(Array.isArray(data[key]) && key=="navMenuItems"){
            for(let navItem of data[key])
                HTML+=`<li class="nav-item">
                    <a class="link-light nav-link fw-bold" href="${navItem.path}">${navItem.title}</a>
                   </li>`;

            element.append(HTML);
        }else if(key=="icon"){
            HTML+=`${data[key]["html"]}`;
            element.append(HTML);
        }else if(Array.isArray(data[key]) && key=="underNavMenu"){
            ajaxCallBack("models/get-company-contact.php", "get", "json", null, undefined, undefined, function(response){
                for(let item of data[key])
                    HTML+=`<a href="${item.path}" id="${item.linkID!=undefined? item.linkID:""}" class="btn btn-sm text-white mx-2 d-flex align-items-center flex-shrink-0">
                    <i class="${item.iconClass}"></i> <span class="d-none d-sm-inline">${item.title}</span></a>`;
            
                element.append(HTML);

            let elPh=$("#phoneUnderNav");
            let hrefPh=elPh.attr("href");
            elPh.attr("href", hrefPh+response.telephone);
            }, function(xhr){
                console.log(xhr.responseText);
            });
            
            
        }else if(Array.isArray(data[key]) && key=="carousel-item"){
            let carouselData = data[key]; 
            let carouselItems = element;  
            
            carouselItems.each(function(i) {
                let currentElement = $(this); 
                let itemData = carouselData[i];   
                
                if (itemData) {
                    let slideHTML = `
                        <div class="carousel-caption-custom text-white">
                            <h2 class="fw-bold">${itemData.title}</h2>
                            <p>${itemData.description}</p>
                            <a href="${itemData.path}" class="btn text-white mt-3">${itemData.linkTitle}</a>
                        </div>
                    `;
                    
            // Ubacujemo HTML SAMO U TRENUTNI .carousel-item element
            currentElement.append(slideHTML);
        }});
        }else if(key=="footer"){

            for(let item of data[key]){
                if(item.aboutCompany!=undefined)
                    HTML+=`<div class="container p-4">
                    <div class="row mt-4">
                    <div class="col-lg-4 col-md-12 mb-4 mb-md-0"><h5 class="text-uppercase mb-4">${item.aboutCompany}</h5>
                    <p>${item.textField}</p>
                    <ul class="list-unstyled">
                        <li>${item.registry}&nbsp;<span id="${item.registryId}"></span></li>
                        <li>${item.tin}&nbsp;<span id="${item.tinId}"></span></li>
                    </ul>
                    <div class="mt-4">
                        <a type="button" href="" rel="noopener noreferrer" target="_blank" class="btn btn-floating btn-light btn-lg"><i class="${item.iconInstaClass}"></i></a>
                        <a type="button" href="" rel="noopener noreferrer" target="_blank" class="btn btn-floating btn-light btn-lg"><i class="${item.iconFBClass}"></i></a>
                    </div></div>`;
                if(item.contactTitle!=undefined)
                    HTML+=`<div class="col-lg-4 col-md-6 mb-4 mb-md-0">
                            <h5 class="text-uppercase">${item.contactTitle}</h5>
                            <ul class="list-unstyled mt-4">`;
                if(item.contactIconClass!=undefined)
                    HTML+=`<li class="my-3">
                            <a href="${item.linkContact}" id="${item.id}" rel="noopener noreferrer" class="d-flex align-items-center gap-2 link-light text-decoration-none"><span class=""><i class="${item.contactIconClass} contactFooter"></i></span><span class="ms-2" id="${item.titleID==undefined? "": item.titleID}">${item.title==undefined? "": item.title}</span></a>
                            </li>`;
                if(item.openingHourTitle!=undefined)
                    HTML+=`</ul></div>
                    <div class="col-lg-4 col-md-6 mb-4 mb-md-0">
                    <h5 class="text-uppercase mb-4">${item.openingHourTitle}</h5>
                    <table class="table table-borderless text-center text-white  rounded-3 overflow-hidden" id="${item.tableID}"></table></div></div></div>`;
                if(item.idFooterTrack!=undefined) HTML+=`<div class="text-center p-3 bg-light myBlueColor fst-italic fw-bold" id=${item.idFooterTrack}></div>`;
            }

            element.append(HTML);

            ajaxCallBack("models/get-footer-data.php", "get", "json", null, undefined, undefined, function(response){
                var arraySer=["Pon-Pet", "Sub", "Ned"];
                $("#registryValue").append(response[0].regNum);
                $("#tinValue").append(response[0].tin);

                $("#mail").append(response[0].email);
                $("#phone").append(response[0].phone);

                let counter=0;
                let html=`<tbody class="font-weight-normal">`;
                for(let r of response){
                    html+=`<tr><td>${lang=="eng"?r.day:arraySer[counter]} :</td>`;
                    if(r.opens==r.closes && normalizeHour(r.opens)==0)
                        html+=`<td>${lang=="eng"?"Non-working day":"Neradan dan"}</td>`;
                    else html+=`<td>${normalizeHour(r.opens)} - ${normalizeHour(r.closes)}&nbsp;h</td></tr>`;
                    counter++;
                }
                html+=`</tbody>`;
                $("#footerTableID").append(html);

                let companyPhone=response[0].phone.replace("+", "");
                
                let elWA=$("#whatsAppHref");
                let hrefWA=elWA.attr("href");
                elWA.attr("href", hrefWA+companyPhone);

                let elVi=$("#viberHref");
                let hrefVi=elVi.attr("href");
                elVi.attr("href", hrefVi+companyPhone);

                let elPh=$("#phoneHref");
                let hrefPh=elPh.attr("href");
                elPh.attr("href", hrefPh+response[0].phone);

                /*let elMail=$("#mailHref");
                let mailHref=elMail.attr("href");
                elMail.attr("href", mailHref+response[0].email);*/

                let htmlFooterTrack=`&copy; ${response[0].company}`;
                $("#footerTrack").append(htmlFooterTrack);
            }, function(xhr){
                console.log(xhr);
            });

        }else if(key=="trackContact" && (page=="home" || page==null)){
            HTML+=`<div class="py-3 myBlueColor fw-bold d-flex justify-content-around flex-column flex-sm-row">`;
            
                ajaxCallBack("models/get-company-contact.php", "get", "json", null, undefined, undefined, function(response){
                    for(let item of data[key]){
                        if(item.header!=undefined)
                        HTML+=`<div class="my-auto order-2 order-sm-1 text-center text-sm-start">
                                <h2 class="fw-bold">${item.header}</h2></div>`;
                        if(item.linkClass!=undefined)
                            HTML+=`<div class="rounded myBlueBackground px-5 py-2 text-white d-flex flex-column 
                                    order-1 order-sm-2 mx-auto mx-sm-0 mb-3 mb-sm-0" id="contactBlock">
                            <span class="fs-3"><a href="${item.linkHref}" class="${item.linkClass}">${response.telephone}</a></span><div class="mt-2 mx-auto">`;
                        if(item.iconClass!=undefined){
                            HTML+=`<a href="${item.linkHref}" id="${item.linkID}" class="link-light"><i class="${item.iconClass}"></i></a>`;
                        }
                    }
                    HTML+=`</div></div></div>`;

                    element.append(HTML);

                    let companyPhone=response.telephone.replace("+", "");
                
                    let elPh=$("#phoneHrefTrack");
                    let hrefPh=elPh.attr("href");
                    elPh.attr("href", hrefPh+response.telephone);

                    let elWA=$("#whatsAppHrefTrack");
                    let hrefWA=elWA.attr("href");
                    elWA.attr("href", hrefWA+companyPhone);

                    let elVi=$("#viberHrefTrack");
                    let hrefVi=elVi.attr("href");
                    elVi.attr("href", hrefVi+companyPhone);

                }, function(xhr){
                    console.log(xhr.responseText);
                });
            
        }else if(key=="pricesTitle" && page=="prices"){
            element.append(data[key]);
            ajaxCallBack("models/get-prices.php", "get", "json", null, undefined, undefined, function(response){
                let lang=localStorage.getItem("lang") || "srb";
                let html = "";
                let currentCategory = null;
                
                if(response && response.length!=0){
                    response.forEach(row => {
                        if(currentCategory != row.category_id){
                            currentCategory = row.category_id;
                            html += `<div class="my-2 mt-4">
                                        <h4 class="fst-italic fw-bold border-bottom pb-1 text-center text-md-start">${lang=="srb" ? row.category_name_srb : row.category_name_eng}</h4>`;
                        }

                        let discount;
                        if(row.new_price){
                            discount=((row.price-row.new_price)/row.price)*100;
                            discount=discount.toFixed(2);
                            discount=discount.replace(/\.00$/, '');
                        }

                        // Ispis usluge i cene
                        html += `<div class="d-flex flex-column flex-md-row justify-content-between align-items-center py-1">
                            <div class="d-flex flex-column">
                            <p class="fs-5">${lang=="srb"? row.service_name_srb : row.service_name_eng}</p>
                            <p class="fst-italic ${row["service_note_"+lang]==null?"d-none":""}">${row["service_note_"+lang]}</p>
                            </div>
                            
                                <div class="d-flex flex-column">`;
                        if(row.new_price)
                            html+=`<div><span class="text-decoration-line-through text-danger fs-6">${row.price}</span>&nbsp;&nbsp;<span class="fw-bold discount-badge">-${discount}&nbsp;%</span></div>
                                    <span class="blueColor fw-bold fs-5">${row.new_price} RSD</span></div></div>`;
                        else html+=`<span class="blueColor fw-bold fs-5">${row.price} RSD</span></div></div>`;
                    });

                    $("#priceList").append(html);
                }else{//testirati
                    let messageObj=response.find(x => x.noItemsPriceList != undefined);
                    let html=`<p class="fst-italic text-center">${messageObj.noItemsPriceList}</p>`;

                    $("#priceList").append(html);
                }
            }, function(xhr){
                console.log(xhr.responseText);
            });
        }else if(key=="faqSection" && page=="faq"){
            writeFaq(element, data[key], lang);
            
        }else if(key=="faqSection" && (page=="home" || page==null)){
            writeFaq(element, data[key], lang);

            let html=`<p class="fst-italic w-75 mx-auto">
                ${lang=="srb"?"Imate pitanje?":"Have question?"}
                <a href="/vezbanje/project/index.php?page=faq#askQuestionForm" class="myBlueColor link-offset-2">${lang=="srb"?"Pišite nam!":"Write us!"}</a>
            </p>`;
            $("#faqNote").append(html);
        }else if(key=="askQuestionForm" && page=="faq"){
            for(let item of data[key]){
                if(item.header!=undefined)
                    HTML+=`<div class="row g-3"><h2 class="text-center fw-bold">${item.header}</h2>`;
                if(item.label!=undefined)
                    HTML+=`<div class="${item.divClass} form-group">
                        <label for="" class="my-1">${item.label}</label>
                        <input type="${item.inputType}" class="form-control myBlueColor fw-bold" id="${item.inputID}" />
                    </div>`;
                if(item.labelQuestion!=undefined)
                    HTML+=`<div class="${item.divClass} form-group">
                        <label for="" class="my-1">${item.labelQuestion}</label>
                        <textArea id="${item.inputID}" rows="${item.rows}" class="form-control myBlueColor fw-bold"></textArea>
                    </div>`;
                if(item.buttonSend!=undefined)
                    HTML+=`<div class="col-12 col-md-6 col-lg-3 mx-auto mt-4 mb-3"><input type="button" class="btn text-white myBlueBackground w-100" value="${item.buttonSend}" id="${item.buttonID}"/></div></div>
                <div style="display:none !important">
                    <input type="text" name="website" id="websiteCaptcha" autocomplete="off">
                </div>`;
            }

            element.append(HTML);
        }else if(key=="aboutUs" && page=="about"){
            let counter=1;
            for(let item of data[key]){
                if(item.header!=undefined)
                    HTML+=`<div class="text-center mb-5">
                            <h2>${item.header}</h2>
                        </div>`;
                if(item.paragraph!=undefined){
                    if(counter==1)
                        HTML+=`<div class="row align-items-start"><div class="col-12 col-md-7 text-justify-sm">`;
                    HTML+=`<p>${item.paragraph}</p>`;

                    counter++;
                }
                if(item.imageAlt!=undefined){
                    HTML+=`</div><div class="col-12 col-md-5 text-center mt-4 mt-md-0">
                            <img 
                                src="${item.imageSrc}" 
                                alt="${item.imageAlt}" 
                                class="img-fluid rounded picAboutUs"/></div>`;
                }
            }
            HTML+=`</div>`;

            element.append(HTML);
        }else if(key=="aboutUs" && (page=="home" || page==null)){
            let secondParagraph = data[key][2].paragraph;
            let image=data[key][5];
            let button=data[key][6]; 
           
            HTML+=`<div class="col-12 col-md-7 d-flex flex-column justify-content-center align-items-center text-justify-sm py-4 px-3">
                <p class="px-3">${secondParagraph}</p>
                <a href="${button.link}" class="btn btn-light w-50 myBlueColor fw-bold">${button.buttonReadMore}</a>
                </div>

                <div class="col-12 col-md-5 p-0 m-0">
                <img 
                    src="${image.imageHomeSrc}" 
                    alt="${image.imageHomeAlt}" 
                    class="w-100 d-block h-100 object-fit-cover" />
                </div>`;

            element.append(HTML);
        }else if(key=="contactPage" && page=="contact"){
            ajaxCallBack("models/get-company-contact.php", "get", "json", null, undefined, undefined, function(response){
                let counter=1;
                for(let item of data[key]){
                    if(item.header!=undefined)
                        HTML+=`<div class="text-center mb-5">
                        <h2>${item.header}</h2>
                    </div><div class="row align-items-start"><div class="col-12 col-md-7 text-justify-sm">`;
                    if(item.paragraph!=undefined)
                        HTML+=`<p>${item.paragraph}</p>`;
                    if(item.linkTitle!=undefined){
                        if(counter==1)
                            HTML+=`<ul class="list-unstyled">`;
                        HTML+=`<li class="my-1 fw-bold"><a href="${item.linkHref}" id="${item.linkID}" class="text-decoration-none link-dark">${item.linkTitle} <span class="myBlueColor">${counter!=1?response.telephone: response.email}</span></a></li>`;
                        counter++;
                    }
                    if(item.imageAlt!=undefined)
                        HTML+=`</ul></div><div class="col-12 col-md-5 text-center mt-4 mt-md-0">
                        <img src="${item.imageSrc}" alt="${item.imageAlt}" class="rounded img-fluid rounded picAboutUs"/></div>`;
                }

                element.append(HTML);

        
                let companyPhone=response.telephone.replace("+", "");
                
                    
                let elPh=$("#phoneContactID");
                let hrefPh=elPh.attr("href");
                elPh.attr("href", hrefPh+response.telephone);

                let elWA=$("#WAContactID");
                let hrefWA=elWA.attr("href");
                elWA.attr("href", hrefWA+companyPhone);

                let elVi=$("#viberContactID");
                let hrefVi=elVi.attr("href");
                elVi.attr("href", hrefVi+companyPhone);
                    
            }, function(xhr){
                console.log(xhr.responseText);
            });

            

        }else if(key=="servicesCategoriesHomePage" && (page=="home" || page==null)){
            let header=data[key][0];
            let button=data[key][1];

            HTML+=`<h2 class="my-4 text-center fw-bold">${header.header}</h2>`;

            ajaxCallBack("models/get-all-categories.php", "get", "json", null, undefined, undefined, function(response){
                HTML+=`<div class="row text-center pt-4 justify-content-center justify-content-sm-start">`;
                for(let r of response)
                    HTML+=`<div class="col-12 col-sm-6 col-md-4 mb-2 mb-sm-5 d-flex justify-content-center fw-bold">
                            <span class="me-2">-</span>
                            ${lang=="srb"? r.name: r.name_eng}
                            </div>`;
               HTML+=`<div class="row justify-content-center mt-4">
                        <div class="col-12 col-md-7 d-flex justify-content-center">
                            <a href="${button.link}" class="btn myBlueBackground w-50 fw-bold link-light">
                                ${button.button}</a></div></div>`;

                element.append(HTML);
            }, function(xhr){
                console.log(xhr.responseText);
            });

            
        }else{  
            element.append(data[key]);
            /*za jednostavnije slucajeve, ne objekte nizove itd...*/
        }
            
    }
}

function ajaxCallBack(url, method, dataType, data, contentType, processData, success, error){
    return $.ajax({//samo da ako se svojstvo zove isto kao parametar
        url,
        method,
        dataType,
        data,
        contentType,
        processData,    
        success,
        error
    });
}

//izbaci vodece nule iz vremena
function normalizeHour(timeString) {
    let hour = timeString.substr(0, 2);

    return parseInt(hour, 10); 
}

//menjanje ikonice na expandirajucem meniju
$(document).on("show.bs.collapse hide.bs.collapse", ".collapseMenuFAQ", function (e) {
    let icon = $(this).closest(".collapseMenu").find(".toggleIcon");
    if (e.type == "show") icon.removeClass("fa-plus").addClass("fa-minus");
    else icon.removeClass("fa-minus").addClass("fa-plus");
});

//click na posaljite pitanje
$(document).on("click", "#sendQuestion", async function(){
    let name=$("#questionName").val();
    let surname=$("#questionSurame").val();
    let phone=$("#questionPhone").val();
    let customersEmail=$("#questionEmail").val();
    let question=$("#question").val();
    let hiddenInput=$("#websiteCaptcha").val();

    let errors=[];

    let regExNameSurname = /^[A-ZŽČĐŠĆ][a-zA-ZŽŠĆČĐžšćčđ]{2,}$/;
    let regExMail = /^[a-z0-9.]{4,}@[a-z0-9.-]+\.[a-z]{2,}$/;
    let regExPhone=/^\+[0-9]{8,12}$/;
    let regExQuestion=/^[A-ZČĆŠĐŽ][A-Za-zČĆŠĐŽčćšđž0-9\s\?\!\(\)\#\&\%\.\,\;\:\-\_\=\+\*\/\\]{4,}$/;


    let lang=localStorage.getItem("lang") || "srb";
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();
    let errorsArray=data["sendQuestionErrors"];

    if(!regExNameSurname.test(name) || !regExNameSurname.test(surname))
        errors.push(errorsArray["errorNameInput"]);
    if(!regExPhone.test(phone))
        errors.push(errorsArray["errorPhone"]);
    if(!regExMail.test(customersEmail))
        errors.push(errorsArray["errorMail"]);
    if(!regExQuestion.test(question))
        errors.push(errorsArray["errorQuestion"]);
    if(hiddenInput!=undefined || hiddenInput!=null || hiddenInput.length>0)
        errors.push(errorsArray["errorUknwown"]);

    let objToSend={
        name:name,
        surname:surname,
        phone:phone,
        email:customersEmail,
        question:question
    };


    let toast = $("#myToast");
    toast.removeClass("bg-success bg-danger bg-info bg-warning");

    if(errors.length==0){

        

        ajaxCallBack("models/send-question.php", "post", "json", objToSend, undefined, undefined, function(response){
            $("#toastMessage").html(errorsArray["messageSuccess"]);
            toast.addClass("text-light bg-success");
            let toastElement = new bootstrap.Toast(toast[0], {
                delay: 5000 
            });
            toastElement.show();
        }, function(xhr){
            console.log(xhr.responseText);
        });
    }else{
        let html=`<ul class="list-unstyled fst-italic">`;
        for(let e of errors)
            html+=`<li>${e}</li>`;
        html+="</ul>";

        
        $("#toastMessage").html(html);
        toast.addClass("text-light bg-danger");
        let toastElement = new bootstrap.Toast(toast[0], {
            delay: 5000 
        });
        toastElement.show();
    }
});

//ispis najcescih pitanja
function writeFaq(element, data, lang){
    let HTML="";
    if(data.title!=undefined)
        HTML+=`<h2 class="text-center fw-bold">${data.title}</h2>`;

        ajaxCallBack("models/get-faq.php", "get", "json", null, undefined, undefined, function(response){
            let counter=1;
            for(let r of response){
                HTML+=`<div class="${counter==1? "mt-5": ""} mx-auto d-flex justify-content-center collapseMenu w-75 sectionBlock">
                        <div class="w-100 bg-light border rounded shadow-sm">

                            <button 
                            class="btn w-100 text-start d-flex justify-content-between align-items-center p-3" 
                            type="button" 
                            data-bs-toggle="collapse" 
                            data-bs-target="#expandContent${r.id}" 
                            aria-expanded="false" 
                            aria-controls="expandContent${r.id}">
                            <span class="fw-bold">${lang=="srb"? r.question_srb: r.question_eng}</span>
                            <i class="fa fa-plus toggleIcon"></i>
                            </button>

                                
                            <div class="collapse collapseMenuFAQ" id="expandContent${r.id}">
                            <div class="p-3 border-top">
                                    ${lang=="srb"? r.answer_srb: r.answer_eng}
                            </div></div></div></div>`;
                        counter++;
                }
                element.append(HTML);
            }, function(xhr){
                console.log(xhr.responseText);
            });
}