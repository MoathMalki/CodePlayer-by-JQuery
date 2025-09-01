$(document).ready(function() {
    window.addEventListener('message', function(event) {
        if (event.data && event.data.type === 'console') {
            $('#consoleOutput').show().text('Error: ' + event.data.msg);
        }
    });

    $('#runBtn').on('click', function() {
        $('#consoleOutput').hide().text('');

        const html = $('#htmlCode').val();
        const css = `<style>${$('#cssCode').val()}</style>`;
        const js = $('#jsCode').val();

        const testCode = `
            ${html}
            ${css}
            <script>
                window.onerror = function(msg, url, line, col, error) {
                    parent.postMessage({type: 'console', msg: msg + ' (Line: ' + line + ')'}, '*');
                };
                window.alert = function(){}; // منع ظهور alert أثناء الاختبار
                try {
                    ${js}
                    parent.postMessage({type: 'noerror'}, '*');
                } catch(e) {
                    parent.postMessage({type: 'console', msg: e.toString()}, '*');
                }
            <\/script>
        `;

        const testFrame = document.createElement('iframe');
        testFrame.style.display = 'none';
        document.body.appendChild(testFrame);
        testFrame.contentDocument.open();
        testFrame.contentDocument.write(testCode);
        testFrame.contentDocument.close();

        window.addEventListener('message', handleTestResult);

        function handleTestResult(event) {
            if (event.data && event.data.type === 'noerror') {
                const finalCode = `
                    ${html}
                    ${css}
                    <script>
                        window.onerror = function(msg, url, line, col, error) {
                            parent.postMessage({type: 'console', msg: msg + ' (Line: ' + line + ')'}, '*');
                        };
                        try {
                            ${js}
                        } catch(e) {
                            parent.postMessage({type: 'console', msg: e.toString()}, '*');
                        }
                    <\/script>
                `;
                const iframe = document.getElementById('resultFrame');
                iframe.contentDocument.open();
                iframe.contentDocument.write(finalCode);
                iframe.contentDocument.close();
                $('#consoleOutput').hide().text('');
                cleanup();
            } else if (event.data && event.data.type === 'console') {
                cleanup();
            }
        }

        function cleanup() {
            window.removeEventListener('message', handleTestResult);
            document.body.removeChild(testFrame);
        }
    });

    $('#toggleTheme').on('click', function() {
        $('body').toggleClass('dark-mode');
        if ($('body').hasClass('dark-mode')) {
            $(this).html('☀️ Light Mode');
        } else {
            $(this).html('🌙 Dark Mode');
        }
    });
});