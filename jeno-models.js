'use strict';
window.DKJenoModels = [
  {id:'train', name:'Kereta', parts:[
    {kind:'rect', label:'badan', x:253, y:141, w:190, h:82},
    {kind:'square', label:'kabin', x:128, y:84, w:112, h:112},
    {kind:'circle', label:'roda belakang', x:142, y:231, w:84, h:84},
    {kind:'circle', label:'roda depan', x:363, y:231, w:84, h:84}
  ]},
  {id:'boat', name:'Perahu', parts:[
    {kind:'rect', label:'lambung', x:151, y:232, w:280, h:56},
    {kind:'rect', label:'tiang', x:290, y:57, w:39, h:145},
    {kind:'triangle', label:'layar', x:130, y:62, w:148, h:140},
    {kind:'square', label:'jendela', x:354, y:152, w:62, h:62}
  ]},
  {id:'rocket', name:'Roket', parts:[
    {kind:'rect', label:'badan roket', x:241, y:174, w:118, h:79},
    {kind:'triangle', label:'hidung roket', x:227, y:16, w:146, h:78},
    {kind:'circle', label:'jendela', x:267, y:99, w:66, h:66},
    {kind:'triangle', label:'sirip kiri', x:125, y:173, w:103, h:109},
    {kind:'triangle', label:'sirip kanan', x:372, y:173, w:103, h:109}
  ]},
  {id:'rover', name:'Rover Mars', sizes:['small','large'], parts:[
    {kind:'rect', label:'badan utama', size:'large', turn:0, x:187, y:161, w:168, h:58},
    {kind:'rect', label:'tiang kamera', size:'small', turn:1, x:307, y:71, w:31, h:75},
    {kind:'square', label:'kotak baterai', size:'large', turn:0, x:105, y:146, w:69, h:69},
    {kind:'square', label:'modul sampel', size:'small', turn:0, x:400, y:147, w:43, h:43},
    {kind:'circle', label:'roda depan', size:'large', turn:0, x:376, y:229, w:85, h:85},
    {kind:'circle', label:'lensa kamera', size:'small', turn:0, x:340, y:24, w:44, h:44},
    {kind:'triangle', label:'perisai belakang', size:'large', turn:3, x:23, y:163, w:77, h:76},
    {kind:'triangle', label:'mata bor', size:'small', turn:2, x:510, y:195, w:48, h:43}
  ]},
  {id:'satellite', name:'Satelit Orbit', sizes:['small','medium','large'], stages:['core','panels','antenna'], parts:[
    {kind:'square', label:'komputer penerbangan', size:'large', turn:0, stage:'core', x:254, y:137, w:88, h:88},
    {kind:'rect', label:'baterai cadangan', size:'small', turn:0, stage:'core', x:207, y:241, w:48, h:26},
    {kind:'rect', label:'pendingin inti', size:'medium', turn:1, stage:'core', x:351, y:224, w:42, h:78},
    {kind:'circle', label:'kamera Bumi', size:'medium', turn:0, stage:'core', x:263, y:252, w:68, h:68},
    {kind:'rect', label:'panel luar kiri', size:'large', turn:1, stage:'panels', x:35, y:145, w:54, h:102},
    {kind:'triangle', label:'panel lipat kiri', size:'medium', turn:3, stage:'panels', x:121, y:164, w:62, h:72},
    {kind:'triangle', label:'panel lipat kanan', size:'medium', turn:1, stage:'panels', x:417, y:164, w:62, h:72},
    {kind:'rect', label:'panel luar kanan', size:'large', turn:1, stage:'panels', x:511, y:145, w:54, h:102},
    {kind:'triangle', label:'pemancar kiri', size:'small', turn:0, stage:'antenna', x:140, y:42, w:48, h:42},
    {kind:'circle', label:'penerima sinyal', size:'small', turn:0, stage:'antenna', x:215, y:39, w:46, h:46},
    {kind:'triangle', label:'reflektor sinyal', size:'large', turn:2, stage:'antenna', x:288, y:32, w:92, h:80},
    {kind:'triangle', label:'pemancar kanan', size:'small', turn:1, stage:'antenna', x:412, y:45, w:42, h:48}
  ]}
];
