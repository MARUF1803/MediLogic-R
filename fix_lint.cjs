const fs = require('fs');
const path = require('path');

const modulesDir = path.join(__dirname, 'src', 'modules');

if (fs.existsSync(modulesDir)) {
    fs.readdirSync(modulesDir).forEach(moduleName => {
        const listPath = path.join(modulesDir, moduleName, 'List.jsx');
        if (fs.existsSync(listPath)) {
            let content = fs.readFileSync(listPath, 'utf8');
            
            // Fix import
            content = content.replace(/import React, { useEffect, useState } from 'react';/, "import React from 'react';");
            content = content.replace(/import React, { useState, useEffect } from 'react';/, "import React from 'react';");
            
            // Remove state variables
            content = content.replace(/  const \[data, setData\] = useState\(\[\]\);\n/, '');
            content = content.replace(/  const \[isLoading, setIsLoading\] = useState\(true\);\n/, '');
            
            // Remove useEffect block completely
            content = content.replace(/  useEffect\(\(\) => {[\s\S]*?}, \[\]\);\n/, '');
            
            fs.writeFileSync(listPath, content);
            console.log(`Fixed ${listPath}`);
        }
    });
}
