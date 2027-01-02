import pypdf,os
S='/mnt/project-files/logo-caps/pdf/'; D='/mnt/project-files/store-covers/downloads-with-covers/'; os.makedirs(D,exist_ok=True)
M={'CRAP Leadership Self-Assessment':'crap-leadership-self-assessment','Leadership Accountability Checklist':'leadership-accountability-checklist','Difficult Conversation Field Guide':'difficult-conversation-field-guide','Digital Companion Workbook':'digital-companion-workbook','Executive Leadership Toolkit':'executive-leadership-toolkit','Cut the CRAP Essentials - Course Workbook':'introductory-leadership-course','Say the Real Thing - Course Workbook':'say-the-real-thing-course','Ask, Then Let Them Teach You - Course Workbook':'coach-down-learn-up-course','Fair by Design - Course Workbook':'fair-by-design-course',"Stop Carrying What Isn't Yours - Course Workbook":'stop-carrying-course','The Art of Leading with Clarity - Course Workbook':'art-of-leading-with-clarity','The 30-Day Challenge - Program Workbook':'30-day-leadership-challenge','The 30-Day Challenge – Participant Workbook':'30-day-participant-workbook','The 90-Day Transformation Program - Program Workbook':'90-day-transformation-program'}
for n,s in M.items():
    src=pypdf.PdfReader(S+n+'.pdf'); w=pypdf.PdfWriter(clone_from=src); c=pypdf.PdfReader(f'out/{s}.pdf'); assert len(c.pages)==1
    w.insert_page(c.pages[0],0); w.remove_page(1); w.compress_identical_objects(remove_orphans=True)
    w.add_metadata({'/Title':n,'/Author':'Dr. Karen Hamilton'}); w.write(D+n+'.pdf')
    r=pypdf.PdfReader(D+n+'.pdf'); assert len(r.pages)==len(src.pages)
    assert all(a.extract_text()==b.extract_text() for a,b in zip(list(r.pages)[1:],list(src.pages)[1:])); print('ok',n,len(r.pages),os.path.getsize(S+n+'.pdf')//1024,'->',os.path.getsize(D+n+'.pdf')//1024,'KB')
