# 🎯 Google Tag Manager Setup Guide

## ✅ **GTM CODE ADDED TO YOUR SITE**

Your site now has Google Tag Manager integration ready! Here's what you need to do:

### **1. Get Your GTM Container ID**
1. Go to [Google Tag Manager](https://tagmanager.google.com/)
2. Create a new account or use existing
3. Create a new container for your website
4. Copy your Container ID (format: GTM-XXXXXXX)

### **2. Update Your Site**
Replace `GTM-XXXXXXX` in these files with your actual Container ID:
- `index.html` (2 places - head and body)
- `cookies.html` (if you want GTM there too)

### **3. Files to Update**
```html
<!-- In the <head> section -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXXX');</script>

<!-- Right after <body> tag -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXXX"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
```

### **4. What You Can Track**
- Page views
- Button clicks
- Form submissions
- Custom events
- E-commerce transactions
- User interactions

### **5. Testing**
1. Deploy your site
2. Open GTM Preview mode
3. Visit your site
4. Verify tags are firing correctly

---
**Status**: ✅ **GTM Integration Complete**  
**Next Step**: Replace GTM-XXXXXXX with your actual Container ID
